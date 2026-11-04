import Foundation
import Observation

enum AppRole: String, CaseIterable, Identifiable, Hashable {
    case athlete
    case coach

    var id: String { rawValue }

    var title: String {
        switch self {
        case .athlete: return "Athlete"
        case .coach: return "Coach"
        }
    }

    var accent: EosAccent {
        switch self {
        case .athlete: return .voltline
        case .coach: return .iris
        }
    }
}

enum AuthProvider: String, Hashable {
    case firebaseEmail
    case signInWithApple
    case localDemo
    case none
}

enum AuthConfigurationState: String, Hashable {
    case firebaseReady
    case localDemoAllowed
    case notConfigured
}

protocol AuthContract {
    var localDemoLabel: String { get }
    func headline() -> String
    func configurationState() -> AuthConfigurationState
}

struct FitConnectAuthAdapter: AuthContract {
    let localDemoLabel = "LOCAL_DEMO"

    /// Athlete-first sign-in copy. There is no role choice at sign-in.
    func headline() -> String {
        "ONE LOGIN. Sign in once to train, recover and perform."
    }

    func configurationState() -> AuthConfigurationState {
        if FirebaseBootstrap.plistPresent {
            return .firebaseReady
        }
        if FitRuntime.localDemoAllowed() {
            return .localDemoAllowed
        }
        return .notConfigured
    }
}

struct IdentityProfile: Hashable {
    var firebaseUid: String
    var displayName: String
    var email: String?
    /// Always contains `.athlete`. `.coach` only when the server capability says so.
    var modes: Set<AppRole>
    var provider: AuthProvider
}

@MainActor
@Observable
final class AppSessionStore {
    var isAuthenticated = false
    var role: AppRole?
    var identity: IdentityProfile?
    var lastAuthError: String?
    var pendingDeepLink: String?
    /// Mode persisted before relaunch; re-applied once server modes are known.
    private var restoredMode: AppRole?

    var activeMode: AppRole? { role }

    nonisolated static var localDemoAllowed: Bool {
        FitRuntime.localDemoAllowed()
    }

    func completeSignIn(identity: IdentityProfile, active: AppRole = .athlete) {
        // Every account is an Athlete; Coach is only ever added from server capabilities.
        var identity = identity
        identity.modes.insert(.athlete)
        self.identity = identity
        role = identity.modes.contains(active) ? active : .athlete
        isAuthenticated = true
        lastAuthError = nil
        KeychainStore.set(identity.firebaseUid, account: "firebase-uid")
        persist()
    }

    func signInLocalDemo() {
        guard Self.localDemoAllowed else {
            lastAuthError = "LOCAL_DEMO is off. Firebase Auth is required."
            return
        }
        completeSignIn(
            identity: IdentityProfile(
                firebaseUid: "local-demo",
                displayName: "Local athlete",
                email: nil,
                modes: [.athlete],
                provider: .localDemo
            ),
            active: .athlete
        )
    }

    func switchMode(to next: AppRole) {
        guard isAuthenticated, identity?.modes.contains(next) == true else { return }
        role = next
        persist()
    }

    /// Re-reads server capabilities (GET /api/v1/identity/me). Failure keeps the account athlete-only.
    func refreshModes() async {
        guard isAuthenticated, let current = identity, current.provider != .localDemo else { return }
        let modes = await IdentityModes.fetch()
        guard var latest = identity, latest.firebaseUid == current.firebaseUid else { return }
        latest.modes = modes
        identity = latest
        if let preferred = restoredMode, modes.contains(preferred) {
            role = preferred
        } else if let role, !modes.contains(role) {
            self.role = .athlete
        }
        restoredMode = nil
        persist()
    }

    func signOut() {
        identity = nil
        role = nil
        restoredMode = nil
        isAuthenticated = false
        lastAuthError = nil
        KeychainStore.delete(account: "firebase-uid")
        KeychainStore.delete(account: "firebase-id-token")
        KeychainStore.delete(account: "apple-user-id")
        UserDefaults.standard.removeObject(forKey: "fitconnect.session")
    }

    func restore() {
        guard let data = UserDefaults.standard.data(forKey: "fitconnect.session"),
              let raw = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let uid = raw["uid"] as? String,
              let name = raw["name"] as? String,
              let provider = AuthProvider(rawValue: raw["provider"] as? String ?? "none"),
              let mode = AppRole(rawValue: raw["mode"] as? String ?? "athlete")
        else { return }
        if provider == .localDemo && !Self.localDemoAllowed { return }
        // Athlete until the server confirms more (see refreshModes).
        completeSignIn(
            identity: IdentityProfile(
                firebaseUid: uid,
                displayName: name,
                email: raw["email"] as? String,
                modes: [.athlete],
                provider: provider
            ),
            active: .athlete
        )
        restoredMode = mode
    }

    private func persist() {
        guard let identity else { return }
        let payload: [String: Any] = [
            "uid": identity.firebaseUid,
            "name": identity.displayName,
            "email": identity.email ?? "",
            "provider": identity.provider.rawValue,
            "mode": role?.rawValue ?? AppRole.athlete.rawValue
        ]
        if let data = try? JSONSerialization.data(withJSONObject: payload) {
            UserDefaults.standard.set(data, forKey: "fitconnect.session")
        }
    }
}
