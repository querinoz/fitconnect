package com.fitconnect.android.ui.onboarding

import androidx.annotation.DrawableRes
import androidx.annotation.StringRes
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.fitconnect.android.R
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.designui.theme.reduceMotionEnabled
import kotlinx.coroutines.launch

/** One idea per page (spec 6.2). Copy only promises what the app ships: plans/metrics, Health Connect, the feed. */
internal data class IntroPage(@DrawableRes val image: Int, @StringRes val title: Int, @StringRes val body: Int, val tag: String)

internal val INTRO_PAGES = listOf(
    IntroPage(R.drawable.fc_train_hero, R.string.intro_1_title, R.string.intro_1_body, "intro_page_train"),
    IntroPage(R.drawable.fc_profile_banner, R.string.intro_2_title, R.string.intro_2_body, "intro_page_health"),
    IntroPage(R.drawable.fc_splash_bg, R.string.intro_3_title, R.string.intro_3_body, "intro_page_community"),
)

/** Pre-auth intro (mockup 02-04). Completion only routes to sign-in; nothing is persisted locally. */
@Composable
fun IntroPager(onDone: () -> Unit) {
    val pager = rememberPagerState(pageCount = { INTRO_PAGES.size })
    val scope = rememberCoroutineScope()
    val reduceMotion = reduceMotionEnabled()
    val floor = MaterialTheme.colorScheme.background
    Column(Modifier.fillMaxSize().background(floor).testTag("screen_intro")) {
        HorizontalPager(state = pager, modifier = Modifier.weight(1f)) { index ->
            val page = INTRO_PAGES[index]
            Column(Modifier.fillMaxSize().testTag(page.tag)) {
                Box(Modifier.fillMaxWidth().weight(1f)) {
                    Image(
                        painter = painterResource(page.image),
                        contentDescription = null,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                    Box(
                        Modifier.fillMaxSize().background(
                            Brush.verticalGradient(listOf(Color.Transparent, Color.Transparent, floor)),
                        ),
                    )
                }
                Column(Modifier.padding(horizontal = 24.dp, vertical = EliteSpace.Md)) {
                    Text(stringResource(page.title), style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.colorScheme.onSurface)
                    Spacer(Modifier.height(EliteSpace.Sm))
                    Text(stringResource(page.body), style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = EliteSpace.Sm).testTag("intro_dots"),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            INTRO_PAGES.indices.forEach { i ->
                val active = i == pager.currentPage
                Box(
                    Modifier.height(6.dp).width(if (active) 22.dp else 6.dp).clip(CircleShape)
                        .background(if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.4f)),
                )
            }
        }
        Column(
            Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 24.dp, vertical = EliteSpace.Md),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            val last = pager.currentPage == INTRO_PAGES.lastIndex
            EliteButton(
                label = stringResource(if (last) R.string.intro_start else R.string.intro_next),
                onClick = {
                    if (last) onDone() else scope.launch {
                        if (reduceMotion) pager.scrollToPage(pager.currentPage + 1) else pager.animateScrollToPage(pager.currentPage + 1)
                    }
                },
                modifier = Modifier.fillMaxWidth().testTag("intro_next"),
            )
            TextButton(onClick = onDone, modifier = Modifier.size(width = 200.dp, height = 48.dp).testTag("intro_skip")) {
                Text(stringResource(R.string.intro_skip), color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}
