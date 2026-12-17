import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../api";

export const fetchServices = createAsyncThunk("services/fetchServices", async function () {
  const res = await api.get("/services");
  return res.data;
});

const ServiceSlice = createSlice({
  name: "Services",
  initialState: { items: [], error: "", loading: false },
  extraReducers: (builder) => {
    builder.addCase(fetchServices.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchServices.fulfilled, (state, action) => {
      state.loading = false;
      state.error = "";
      state.items = action.payload.services;
    });
    builder.addCase(fetchServices.rejected, (state) => {
      state.loading = false;
      state.error = "Failed to fetch services";
    });
  },
});

export default ServiceSlice.reducer;
