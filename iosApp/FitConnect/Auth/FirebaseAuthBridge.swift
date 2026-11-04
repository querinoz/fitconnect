import Foundation
#if canImport(FirebaseAuth)
import FirebaseAuth
#endif
#if canImport(AuthenticationServices)
import AuthenticationServices
#endif

enum AuthRuntimeError: Error, Equatable {
    case notConfigured
    case network
    case invalidCredentials
    case appleUnavailable
    case cancelled
}

protocol FirebaseAuthRuntime {
    var isConfigured: Bool { get }
    func signIn(email: String, password: String) async -> Result<IdentityProfile, AuthRuntimeError>
    func signInWithApple() async -> Result<IdentityProfile, AuthRuntimeError>
    func restore() async -> IdentityProfile?
    func signOut()
}

struct FirebaseAuthBridge: FirebaseAuthRuntime {
    var isConfigured: Bool { FirebaseBootstrap.plistPresent }

    func signIn(email: String, password: String) async -> Result<IdentityProfile, AuthRuntimeError> {
        guard FirebaseBootstrap.configureIfPresent() else { return .failure(.notConfigured) }
        #if canImport(FirebaseAuth)
        do {
            let result = try await Auth.auth().signIn(withEmail: email, password: password)
            if let token = try? await result.user.getIDToken() {
                KeychainStore.set(token, account: "firebase-id-token")
            }
            let modes = await IdentityModes.fetch()
            return .success(IdentityProfile(
                firebaseUid: result.user.uid,
                displayName: result.user.displayName ?? email,
                email: result.user.email,
                modes: modes,
                provider: .firebaseEmail
            ))
        } catch {
            return .failure(.invalidCredentials)
        }
        #else
        return .failure(.notConfigured)
        #endif
    }

    func signInWithApple() async -> Result<IdentityProfile, AuthRuntimeError> {
        guard FirebaseBootstrap.configureIfPresent() else { return .failure(.notConfigured) }
        #if canImport(AuthenticationServices)
        let result = await AppleSignInCoordinator().signIn()
        guard case .success(var identity) = result else { return result }
        identity.modes = await IdentityModes.fetch()
        return .success(identity)
        #else
        return .failure(.notConfigured)
        #endif
    }

    func restore() async -> IdentityProfile? {
        #if canImport(FirebaseAuth)
        guard FirebaseBootstrap.configureIfPresent(), let user = Auth.auth().currentUser else { return nil }
        let modes = await IdentityModes.fetch()
        return IdentityProfile(
            firebaseUid: user.uid,
            displayName: user.displayName ?? "Athlete",
            email: user.email,
            modes: modes,
            provider: user.providerData.contains(where: { $0.providerID == "apple.com" }) ? .signInWithApple : .firebaseEmail
        )
        #else
        return nil
        #endif
    }

    func signOut() {
        #if canImport(FirebaseAuth)
        if FirebaseBootstrap.configureIfPresent() {
            try? Auth.auth().signOut()
        }
        #endif
        KeychainStore.delete(account: "firebase-uid")
        KeychainStore.delete(account: "firebase-id-token")
        KeychainStore.delete(account: "apple-user-id")
    }
}

/// Every account is an Athlete. Coach is added only when GET /api/v1/identity/me lists the
/// "coach" capability (live coach entitlement). Any failure keeps the account athlete-only.
enum IdentityModes {
    static func fetch(client: FitAPIClient = AppServices.apiClient) async -> Set<AppRole> {
        #if canImport(FirebaseAuth)
        // Fresh ID token so /me is not rejected with an expired bearer.
        if FirebaseBootstrap.configureIfPresent(), let token = try? await Auth.auth().currentUser?.getIDToken() {
            KeychainStore.set(token, account: "firebase-id-token")
        }
        #endif
        guard case .success(let data) = await client.get("/api/v1/identity/me") else {
            return [.athlete]
        }
        return modes(fromMe: data)
    }

    static func modes(fromMe data: Data) -> Set<AppRole> {
        guard let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let capabilities = json["capabilities"] as? [String],
              capabilities.contains("coach")
        else { return [.athlete] }
        return [.athlete, .coach]
    }
}
