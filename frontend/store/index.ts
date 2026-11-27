import { configureStore } from "@reduxjs/toolkit";
import { homeBannerApi } from "./homeBannerApi";
import { developerApi } from "./developersAPI";
import { slidingTextApi } from "./slidingTextApi";

import { ourProcessApi } from "./ourProcessApi";
import { whyAtpApi } from "./whyAtpApi";
import { ourTeamApi } from "./ourTeamApi";
import { leadershipTeamApi } from "./leadershipTeamApi";
import { faqApi } from "./faqApi";
import { testimonialsApi } from "./testimonialsApi";
import { privacyApi } from "./privacyPolicyApi";
import { termsApi } from "./termsApi";
import { projectsApi } from "./projectsApi";
import { servicesApi } from "./servicesApi";
import { aboutUsApi } from "./aboutUsApi";
import { ceoIntroApi } from "./ceoIntroApi";
import { contactApi } from "./contactApi";
import { settingApi } from "./settingApi";
import { seoApi } from "./seoApi";

export const store = configureStore({
  reducer: {
    homeBannerApi: homeBannerApi.reducer,
    developerApi: developerApi.reducer,
    slidingTextApi: slidingTextApi.reducer,
    ceoIntroApi: ceoIntroApi.reducer,
    ourProcessApi: ourProcessApi.reducer,
    whyAtpApi: whyAtpApi.reducer,
    ourTeamApi: ourTeamApi.reducer,
    leadershipTeamApi: leadershipTeamApi.reducer,
    faqApi: faqApi.reducer,
    testimonialsApi: testimonialsApi.reducer,
    privacyApi: privacyApi.reducer,
    termsApi: termsApi.reducer,
    projectsApi: projectsApi.reducer,
    servicesApi: servicesApi.reducer,
    aboutUsApi: aboutUsApi.reducer,
    contactApi: contactApi.reducer,
    settingApi: settingApi.reducer,
    seoApi: seoApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      homeBannerApi.middleware,
      developerApi.middleware,
      slidingTextApi.middleware,
      ceoIntroApi.middleware,
      ourProcessApi.middleware,
      whyAtpApi.middleware,
      ourTeamApi.middleware,
      leadershipTeamApi.middleware,
      faqApi.middleware,
      testimonialsApi.middleware,
      privacyApi.middleware,
      termsApi.middleware,
      projectsApi.middleware,
      servicesApi.middleware,
      aboutUsApi.middleware,
      contactApi.middleware,
      settingApi.middleware,
      seoApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
