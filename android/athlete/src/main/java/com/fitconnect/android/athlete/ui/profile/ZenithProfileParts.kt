package com.fitconnect.android.athlete.ui.profile

import android.graphics.BitmapFactory
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.Watch
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt
import java.io.File

private val Card = Color(0xFF0F1724)
private val Track = Color(0xFF1A293B)

/** Zenith 18 identity row: avatar (tap to change photo), name, role line, level + progress bar. */
@Composable
fun ZenithProfileIdentity(
    name: String,
    roleLine: String,
    levelLine: String,
    progress: Float?,
    avatarPath: String?,
    onAvatarPathChanged: (String) -> Unit,
) {
    val context = LocalContext.current
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri: Uri? ->
        uri ?: return@rememberLauncherForActivityResult
        ProfileMediaStore.copyFromUri(context, uri, ProfileMediaStore.avatarFile(context))?.let(onAvatarPathChanged)
    }
    Row(Modifier.fillMaxWidth().testTag("profile_zenith_identity"), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.size(76.dp).clip(CircleShape).border(2.dp, ZenithVolt, CircleShape).background(Card)
                .clickable(role = Role.Button) { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
                .testTag("profile_avatar"),
            contentAlignment = Alignment.Center,
        ) {
            val bmp = remember(avatarPath) {
                avatarPath?.takeIf { File(it).exists() }?.let { BitmapFactory.decodeFile(it)?.asImageBitmap() }
            }
            if (bmp != null) Image(bmp, name, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            else Text(name.take(1).uppercase(), style = ZenithType.CardTitle.copy(fontSize = 28.sp), color = ZenithVolt)
        }
        Spacer(Modifier.width(16.dp))
        Column(Modifier.weight(1f)) {
            Text(name, style = ZenithType.CardTitle.copy(fontSize = 20.sp), color = ZenithOnSurface)
            Text(roleLine, style = ZenithType.Meta, color = ZenithSpec.Muted)
            Spacer(Modifier.height(4.dp))
            Text(levelLine, style = ZenithType.Meta.copy(fontWeight = FontWeight.SemiBold), color = ZenithVolt)
            Spacer(Modifier.height(6.dp))
            Box(Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)).background(Track)) {
                val f = (progress ?: 0f).coerceIn(0f, 1f)
                if (f > 0f) Box(Modifier.fillMaxWidth(f).height(6.dp).clip(RoundedCornerShape(3.dp)).background(ZenithVolt))
            }
        }
    }
}

@Composable
private fun DeviceTile(label: String, icon: ImageVector, tag: String, onClick: () -> Unit, modifier: Modifier) {
    Column(
        modifier.clip(RoundedCornerShape(14.dp)).background(Color(0xFF111A28))
            .border(1.dp, ZenithOnSurface.copy(alpha = 0.06f), RoundedCornerShape(14.dp))
            .clickable(role = Role.Button, onClick = onClick).padding(vertical = 14.dp).testTag(tag),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Icon(icon, null, tint = ZenithOnSurface, modifier = Modifier.size(26.dp))
        Spacer(Modifier.height(8.dp))
        Text(label, style = ZenithType.Meta, color = ZenithOnSurface)
    }
}

/** "Liga os teus dispositivos": Wearable / Saúde / Apps. */
@Composable
fun ZenithDevicesCard(onWearable: () -> Unit, onHealth: () -> Unit, onApps: () -> Unit) {
    Column(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Card)
            .border(1.dp, ZenithOnSurface.copy(alpha = 0.06f), RoundedCornerShape(16.dp)).padding(16.dp)
            .testTag("profile_devices_card"),
    ) {
        Text(stringResource(R.string.athlete_zp_devices_title), style = ZenithType.CardTitle, color = ZenithOnSurface)
        Text(stringResource(R.string.athlete_zp_devices_body), style = ZenithType.Meta, color = ZenithSpec.Muted)
        Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            DeviceTile(stringResource(R.string.athlete_zp_tile_wearable), Icons.Outlined.Watch, "profile_tile_wearable", onWearable, Modifier.weight(1f))
            DeviceTile(stringResource(R.string.athlete_zp_tile_health), Icons.Outlined.FavoriteBorder, "profile_tile_health", onHealth, Modifier.weight(1f))
            DeviceTile(stringResource(R.string.athlete_zp_tile_apps), Icons.Outlined.Add, "profile_tile_apps", onApps, Modifier.weight(1f))
        }
    }
}

/** Mockup 18 list row: icon, title, subtitle, chevron. */
@Composable
fun ZenithMenuRow(title: String, subtitle: String, icon: ImageVector, tag: String, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clickable(role = Role.Button, onClick = onClick).padding(vertical = 14.dp).testTag(tag),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, null, tint = ZenithOnSurface, modifier = Modifier.size(26.dp))
        Spacer(Modifier.width(16.dp))
        Column(Modifier.weight(1f)) {
            Text(title, style = ZenithType.CardTitle, color = ZenithOnSurface)
            Text(subtitle, style = ZenithType.Meta, color = ZenithSpec.Muted)
        }
        Icon(Icons.Outlined.ChevronRight, null, tint = ZenithSpec.Muted)
    }
}
