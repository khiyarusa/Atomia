import { Component, type ErrorInfo, type ReactNode } from "react";
import { t, type Lang } from "@atomia/ui";

interface Props { lang: Lang; children: ReactNode; }
interface State { hasError: boolean; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(): State { return { hasError: true }; }
  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Atomia UI error:", error, info.componentStack);
  }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="error-boundary" role="alert">
        <section className="panel-card state-view state-error">
          <span className="state-error-icon" aria-hidden="true">⚠</span>
          <h1>{t("errorTitle", this.props.lang)}</h1>
          <p className="muted">{t("errorBody", this.props.lang)}</p>
          <div className="row-actions">
            <button className="primary" onClick={() => this.setState({ hasError: false })}>{t("errorTryAgain", this.props.lang)}</button>
            <button className="chip" onClick={() => window.location.reload()}>{t("errorReload", this.props.lang)}</button>
          </div>
        </section>
      </main>
    );
  }
}
