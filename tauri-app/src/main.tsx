import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { UpdateBanner } from "./components/UpdateBanner";
import "./index.css";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#050a09] text-red-200 p-8 flex flex-col items-center justify-center text-center space-y-4">
          <h1 className="text-xl font-bold text-amber-300">⚠️ Đã xảy ra lỗi giao diện</h1>
          <pre className="text-xs bg-black/70 border border-red-800 p-4 rounded-xl max-w-2xl overflow-auto text-left">
            {this.state.error.message}
          </pre>
          <button
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs"
          >
            Làm Mới & Tải Lại
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
      <UpdateBanner />
    </ErrorBoundary>
  </React.StrictMode>
);
