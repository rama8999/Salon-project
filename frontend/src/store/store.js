import { configureStore } from "@reduxjs/toolkit";
import ServiceSlice from "./Slices/ServiceSlice";

const store = configureStore({
  reducer: {
    Services: ServiceSlice,
  },
});
export default store;
