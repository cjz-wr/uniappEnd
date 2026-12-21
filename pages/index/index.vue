<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import CityPicker from '@/components/city-picker/city-picker.vue'
import DiaryItem from '@/components/diary-item/diary-item.vue'
import EmptyState from '@/components/empty-state/empty-state.vue'
import WeatherCard from '@/components/weather-card/weather-card.vue'
import { useWeather } from '@/composables/useWeather.js'
import { listRecentDiaries, updateDiary } from '@/services/diary.js'
import { formatAlmanacDate } from '@/utils/format.js'

const {
  weather,
  loading: weatherLoading,
  error: weatherError,
  cityPickerVisible,
  refresh: refreshWeather,
  pickCity,
  openCityPicker,
} = useWeather()

const recent = ref([])
const recentLoading = ref(false)
const recentError = ref('')

const todayAlmanac = computed(() => formatAlmanacDate(new Date()))

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜阑灯下 · 宜静心记事'
  if (hour < 11) return '晨光初透 · 早安'
  if (hour < 14) return '日影正中 · 午安'
  if (hour < 18) return '午后微风 · 下午好'
  return '暮色四合 · 晚上好'
})

const hasRecent = computed(() => recent.value.length > 0)

async function loadRecent() {
  recentLoading.value = true
  recentError.value = ''
  try {
    recent.value = await listRecentDiaries()
  } catch (error) {
    console.error('[index] 加载最近日记失败', error)
    recentError.value = error.message
    recent.value = []
  } finally {
    recentLoading.value = false
  }
}

function openDetail(diary) {
  uni.navigateTo({ url: `/pages/detail/detail?id=${diary.id}` })
}

function createDiary() {
  uni.navigateTo({ url: '/pages/edit/edit' })
}

function goList() {
  uni.switchTab({ url: '/pages/list/list' })
}

async function onToggleFavorite(diary) {
  try {
    await updateDiary(diary.id, {
      title: diary.title,
      content: diary.content,
      mood: diary.mood,
      isFavorite: !diary.isFavorite,
    })
    diary.isFavorite = !diary.isFavorite
    uni.showToast({ title: diary.isFavorite ? '已收入珍藏' : '已取消珍藏', icon: 'none' })
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

onShow(() => {
  refreshWeather()
  loadRecent()
})
</script>

<template>
  <view class="home">
    <!-- 台历式抬头：大号衬线日期 + 节律问候 + 提笔入口 -->
    <view class="home__masthead">
      <view class="home__almanac">
        <text class="home__day">{{ todayAlmanac.day }}</text>
        <view class="home__date-meta">
          <text class="home__ym">
            {{ todayAlmanac.yearMonth }} · {{ todayAlmanac.weekday }}
          </text>
          <text class="home__greeting">{{ greeting }}</text>
        </view>
      </view>

      <view class="home__write" @click="createDiary">
        <uni-icons type="compose" size="16" color="#fbf8f1" />
        <text class="home__write-text">提笔</text>
      </view>
    </view>

    <WeatherCard
      :weather="weather"
      :loading="weatherLoading"
      :error="weatherError"
      @refresh="refreshWeather({ force: true })"
      @pick-city="openCityPicker"
    />
<!--这段模板是首页“近日手记”模块的标题头：左边用装饰竖条和衬线标题标明区块，右边提供“全部目录”跳转入口，点击后通过 uni.switchTab 切到日记列表 Tab 页。


  -->
    <view class="home__section">
      <view class="home__section-head">
        <view class="home__section-title-wrap">
          <view class="home__seal-dot" />
          <text class="home__section-title">近日手记</text>
        </view>
        <text class="home__section-more" @click="goList">全部目录 ›</text>
      </view>

      <EmptyState
        v-if="recentError"
        variant="error"
        title="手记读取失败"
        :description="recentError"
        action-text="重新加载"
        compact
        @action="loadRecent"
      />

      <template v-else>
        <DiaryItem
          v-for="item in recent"
          :key="item.id"
          :diary="item"
          @click="openDetail"
          @toggle-favorite="onToggleFavorite"
        />

        <EmptyState
          v-if="!recentLoading && !hasRecent"
          variant="journal"
          title="纸页尚白，待你落笔"
          description="记下今天的心情与见闻，顺便封存此刻窗外的天气"
          action-text="写下第一篇"
          compact
          @action="createDiary"
        />
      </template>
    </view>

    <CityPicker v-model:visible="cityPickerVisible" @select="pickCity" />
  </view>
</template>

<style scoped lang="scss">
.home {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 28rpx) $dm-space-lg 180rpx;
  background-color: $dm-bg;
}

.home__masthead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: $dm-space-md;
  margin-bottom: $dm-space-lg;
  border-bottom: 1rpx solid $dm-line-strong;
}

.home__almanac {
  display: flex;
  align-items: center;
}

.home__day {
  font-family: $dm-font-serif;
  font-size: 72rpx;
  font-weight: 700;
  line-height: 1;
  color: $dm-ink;
  letter-spacing: -1rpx;
}

.home__date-meta {
  display: flex;
  flex-direction: column;
  margin-left: 18rpx;
  padding-left: 18rpx;
  border-left: 1rpx solid $dm-line-strong;
}

.home__ym {
  font-size: 22rpx;
  font-weight: 600;
  letter-spacing: 1rpx;
  color: $dm-muted;
}

.home__greeting {
  margin-top: 4rpx;
  font-family: $dm-font-serif;
  font-size: 28rpx;
  font-weight: 600;
  color: $dm-ink;
}

.home__write {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 68rpx;
  padding: 0 26rpx;
  background-color: $dm-ink-btn;
  border-radius: $dm-radius-sm;
  box-shadow: 0 6rpx 16rpx rgba(36, 33, 29, 0.14);
}

.home__write-text {
  margin-left: 8rpx;
  font-size: 25rpx;
  font-weight: 500;
  letter-spacing: 1rpx;
  color: #fbf8f1;
}

.home__section {
  margin-top: $dm-space-xl;
}

.home__section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $dm-space-md;
}

.home__section-title-wrap {
  display: flex;
  align-items: center;
}

.home__seal-dot {
  width: 10rpx;
  height: 28rpx;
  margin-right: 12rpx;
  background-color: $dm-primary;
  border-radius: 3rpx;
}

.home__section-title {
  font-family: $dm-font-serif;
  font-size: 34rpx;
  font-weight: 600;
  color: $dm-ink;
}

.home__section-more {
  font-size: 24rpx;
  color: $dm-muted;
}
</style>
