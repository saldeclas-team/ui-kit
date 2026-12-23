import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";

import { UIKitContext } from "../../provider/provider-context";
import { useUIKit } from "../../provider/use-ui-kit";
import type { BottomSheetBodyProps, BottomSheetBodyRef } from "./bottom-sheet-body-types";
import { getExpoUIBottomSheet, getExpoUIBottomSheetView } from "./expo-ui-bottom-sheet-probe";
import type { ExpoUIBottomSheetMethods } from "./expo-ui-bottom-sheet-probe";

/**
 * Web BottomSheet body — renders `@expo/ui/community/bottom-sheet`'s
 * web sheet, which is built on the HTML `<dialog>` element since
 * `@expo/ui` 58 (it used `vaul` before).
 *
 * ### What is web-specific here
 *
 * - **`radius`** — the web sheet applies the whole `backgroundStyle`
 *   to its panel, so the top corner radius is forwarded here. iOS
 *   and Android read only `backgroundColor` from that style.
 *
 * ### Not themable on web
 *
 * - **Backdrop** — the dialog draws a fixed scrim
 *   (`rgba(0, 0, 0, 0.4)`); no prop reaches it.
 * - **Handle** — its color is derived from the sheet background's
 *   luminance; no prop reaches it.
 */
export const BottomSheetBody = forwardRef<BottomSheetBodyRef, BottomSheetBodyProps>(
  function BottomSheetBody(
    {
      children,
      snapPoints,
      enablePanDownToClose,
      enableDynamicSizing,
      onChange,
      onDismiss,
      chromeColors,
      radius,
      testID,
      fallback,
    },
    ref
  ) {
    const contextValue = useUIKit();
    const NativeBottomSheet = getExpoUIBottomSheet();
    const NativeBottomSheetView = getExpoUIBottomSheetView();

    const nativeRef = useRef<ExpoUIBottomSheetMethods>(null);

    useImperativeHandle(
      ref,
      () => ({
        // The native `present()` takes no argument and always opens at
        // the first snap point; `snapToIndex` opens a closed sheet at the
        // requested one.
        present: (index) =>
          index == null ? nativeRef.current?.present() : nativeRef.current?.snapToIndex(index),
        dismiss: () => nativeRef.current?.dismiss(),
        snapToIndex: (index) => nativeRef.current?.snapToIndex(index),
        expand: () => nativeRef.current?.expand(),
        collapse: () => nativeRef.current?.collapse(),
      }),
      []
    );

    const backgroundStyle = useMemo(
      () => ({
        backgroundColor: chromeColors.background,
        borderTopLeftRadius: radius,
        borderTopRightRadius: radius,
      }),
      [chromeColors.background, radius]
    );

    if (fallback != null) return <>{fallback}</>;
    if (NativeBottomSheet == null || NativeBottomSheetView == null) return null;

    return (
      <NativeBottomSheet
        ref={nativeRef}
        testID={`${testID}-sheet`}
        snapPoints={snapPoints}
        index={-1}
        onChange={onChange}
        onDismiss={onDismiss}
        enablePanDownToClose={enablePanDownToClose}
        enableDynamicSizing={enableDynamicSizing}
        backgroundStyle={backgroundStyle}
      >
        <NativeBottomSheetView testID={`${testID}-view`} style={{ flex: 1 }}>
          <UIKitContext.Provider value={contextValue}>{children}</UIKitContext.Provider>
        </NativeBottomSheetView>
      </NativeBottomSheet>
    );
  }
);
