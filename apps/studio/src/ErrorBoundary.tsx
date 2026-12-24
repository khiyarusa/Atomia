import { Component, type ErrorInfo, type ReactNode } from "react";
import { t, type Lang } from "@atomia/ui";
import { pushToast } from "./toast";

interface Props { lang: Lang; children: ReactNode; }
interface State { hasError: boolean; copied: boolean; errorText: string; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, copied: false, errorText: "" };
  static getDerivedStateFromError(): State { return { hasError: true, copied: false, errorText: "" }; }
  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Atomia UI error:", error, info.componentStack);
    this.setState({ errorText: `${error.name}: ${error.message}\n${info.componentStack ?? ""}`.slice(0, 1200) });
  }
  async copyDiagnostics(): Promise<void> {
    const { lang } = this.props;
    const payload = `Atomia v6 diagnostics\nlang=${lang}\nmode=${document.documentElement.lang}/${document.documentElement.dir}\ntheme=${document.documentElement.dataset.theme ?? "unknown"}\n${this.state.errorText || "No stack captured"}`;
    try {
      await navigator.clipboard.writeText(payload);
      this.setState({ copied: true });
      pushToast(t("diagnosticsCopied", lang), "success");
    } catch {
      pushToast(t("diagnosticsFailed", lang), "error");
    }
  }
  render() {
    if (!this.state.hasError) return this.props.children;
    const { lang } = this.props;
    return (
      <main className="error-boundary" role="alert">
        <section className="panel-card state-view state-error">
          <span className="state-error-icon state-error-bounce" aria-hidden="true">⚠</span>
          <h1>{t("errorTitle", lang)}</h1>
          <p className="muted">{t("errorBody", lang)}</p>
          <div className="row-actions">
            <button className="primary" onClick={() => this.setState({ hasError: false, copied: false })}>{t("errorTryAgain", lang)}</button>
            <button className="chip" onClick={() => window.location.reload()}>{t("errorReload", lang)}</button>
            <button className="chip" onClick={() => void this.copyDiagnostics()}>{this.state.copied ? t("copied", lang) : t("copyDiagnostics", lang)}</button>
          </div>
        </section>
      </main>
    );
  }
}
