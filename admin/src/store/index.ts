import { configureStore } from '@reduxjs/toolkit'
import authSlice from './authSlice'
import { apiSlice } from './apiSlice'
import { settingApi } from './settingApi'
import { homeBannerApi } from './homeBanner'
import { aboutUsApi } from './aboutUsApi'
import { counterApi } from './counterApi'

import { faqApi } from './faqApi'

import { privacyApi } from './privacyPolicyApi'
import { contactApi } from './contactApi'

import { termsApi } from './termsApi'
import { productsApi } from './productsApi'

import { categoryApi } from './categoriesApi'

import { whyChooseUsApi } from './whyChooseUsApi'
import { howToOrderApi } from './howToOrderApi'
import { developerApi } from './developersAPI'
import { projectsApi } from './projectsApi'
import { servicesApi } from './servicesApi'
import { slidingTextApi } from './slidingTextApi'
import { ceoIntroApi } from './ceoIntroApi'
import { ourProcessApi } from './ourProcessApi'
import { whyAtpApi } from './whyAtpApi'
import { ourTeamApi } from './ourTeamApi'
import { leadershipTeamApi } from './leadershipTeamApi'
import { testimonialsApi } from './testimonialsApi'
import { seoApi } from './seoApi'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    [apiSlice.reducerPath]: apiSlice.reducer,
    [categoryApi.reducerPath]: categoryApi.reducer,

    // new
    [homeBannerApi.reducerPath]: homeBannerApi.reducer,
    [aboutUsApi.reducerPath]: aboutUsApi.reducer,
    [developerApi.reducerPath]: developerApi.reducer,
    [projectsApi.reducerPath]: projectsApi.reducer,
    [servicesApi.reducerPath]: servicesApi.reducer,
    [slidingTextApi.reducerPath]: slidingTextApi.reducer,
    [ceoIntroApi.reducerPath]: ceoIntroApi.reducer,
    [ourProcessApi.reducerPath]: ourProcessApi.reducer,
    [whyAtpApi.reducerPath]: whyAtpApi.reducer,
    [ourTeamApi.reducerPath]: ourTeamApi.reducer,
    [leadershipTeamApi.reducerPath]: leadershipTeamApi.reducer,
    [testimonialsApi.reducerPath]: testimonialsApi.reducer,

    [counterApi.reducerPath]: counterApi.reducer,

    [whyChooseUsApi.reducerPath]: whyChooseUsApi.reducer,
    [howToOrderApi.reducerPath]: howToOrderApi.reducer,
    [seoApi.reducerPath]: seoApi.reducer,

    [faqApi.reducerPath]: faqApi.reducer,

    [privacyApi.reducerPath]: privacyApi.reducer,

    [contactApi.reducerPath]: contactApi.reducer,

    [termsApi.reducerPath]: termsApi.reducer,
    [productsApi.reducerPath]: productsApi.reducer,

    [settingApi.reducerPath]: settingApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      apiSlice.middleware,
      categoryApi.middleware,
      homeBannerApi.middleware,

      aboutUsApi.middleware,
      developerApi.middleware,
      projectsApi.middleware,
      servicesApi.middleware,
      slidingTextApi.middleware,
      ceoIntroApi.middleware,
      ourProcessApi.middleware,
      whyAtpApi.middleware,
      ourTeamApi.middleware,
      leadershipTeamApi.middleware,
      testimonialsApi.middleware,
      seoApi.middleware,

      counterApi.middleware,
      faqApi.middleware,
      privacyApi.middleware,
      contactApi.middleware,
      termsApi.middleware,
      productsApi.middleware,
      settingApi.middleware,
      whyChooseUsApi.middleware,
      howToOrderApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
