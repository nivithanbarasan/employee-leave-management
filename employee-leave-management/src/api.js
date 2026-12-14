import axios from "axios";

const api = axios.create({
  baseURL: "https://employee-leave-management-3-lgqh.onrender.com/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
