import React from "react";

// Minimal React Native-shaped placeholders so this file reads like the real
// component without pulling in react-native as a dependency for a reference
// snippet. In the app itself these are plain react-native imports.
declare const View: any;
declare const Text: any;
declare const Pressable: any;
const styles = {
  fallback: {},
  title: {},
  body: {},
  retryButton: {},
  retryLabel: {},
};

interface Props {
  /** Name shown in the fallback and sent to crash reporting on catch. */
  widgetName: string;
  onReportError?: (widgetName: string, error: Error) => void;
  children: React.ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * A boundary sized to one independently-fetched widget, not the whole
 * screen, so a render bug in one widget can't unmount its siblings. Always
 * reports to crash monitoring on catch — a nice fallback shouldn't hide a
 * real defect from anyone watching production.
 */
export class WidgetErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error): void {
    this.props.onReportError?.(this.props.widgetName, error);
  }

  private retry = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        <View style={styles.fallback}>
          <Text style={styles.title}>Couldn&rsquo;t show {this.props.widgetName}</Text>
          <Text style={styles.body}>The rest of this screen is unaffected.</Text>
          <Pressable onPress={this.retry} style={styles.retryButton}>
            <Text style={styles.retryLabel}>Retry</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}
