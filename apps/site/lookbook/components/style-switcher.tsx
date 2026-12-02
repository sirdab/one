"use client";

import { useSyncExternalStore } from "react";
import { Segmented, SegmentedItem } from "@sirdab/one/components/segmented";
import { applyStyle, parseStyle, readStyle, subscribeStyle } from "../style";
import type { LookbookStyle } from "../style";

const emptySubscribe = (): (() => void) => () => {};
const styles: readonly LookbookStyle[] = ["one", "sirdab"];

function StyleOptions({
  value,
  onValueChange,
}: {
  value: LookbookStyle;
  onValueChange?: (value: string) => void;
}): React.JSX.Element {
  return (
    <Segmented
      animated={false}
      value={value}
      onValueChange={onValueChange}
      aria-label="Style"
    >
      <SegmentedItem value="one" label="One" />
      <SegmentedItem value="sirdab" label="Sirdab" />
    </Segmented>
  );
}

/**
 * Switches the lookbook between One's two styles. The components are the
 * same; only the foundation under them changes (data-style on the root).
 */
export function StyleSwitcher(): React.JSX.Element {
  const mounted: boolean = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const style: LookbookStyle = useSyncExternalStore(
    subscribeStyle,
    readStyle,
    (): LookbookStyle => "one",
  );

  if (!mounted) {
    return (
      <div className="style-initial" aria-hidden inert>
        {styles.map((option: LookbookStyle): React.JSX.Element => (
          <div key={option} data-style-initial={option}>
            <StyleOptions value={option} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <StyleOptions
      value={style}
      onValueChange={(next: string): void => applyStyle(parseStyle(next))}
    />
  );
}
