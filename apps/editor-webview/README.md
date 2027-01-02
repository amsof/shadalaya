# Editor for mobile apps

The web editor as one offline file, for a WebView in an iOS, Android or Flutter app. It edits the same [`@shadalaya/rich-text`](../../packages/rich-text/README.md) as the web. To show a saved field without editing, draw it natively: a list of comments should not open a WebView for each.

```sh
npm ci && npm run build   # writes apps/editor-webview/dist/editor.html
```

Ship `editor.html` inside the app. It loads nothing but images. It needs Safari 16.4 (iOS 16.4) or Chrome 111 (Android's WebView updates itself).

## Messages

Both sides send JSON strings. The page calls `EditorBridge.postMessage(json)`, which the app provides. The app calls `receiveFromApp(json)` in the page. Ignore a `type` you do not know: later versions add some.

1. The page sends `ready`.
2. The app sends `init`.
3. The page sends `change` after every edit. Save its `value`.

| To the page | |
| --- | --- |
| `init` | `value`, `profile` (`plain`, `comment` or `document`), `placeholder`, `label`, `maxLength`, `readOnly`, `autoFocus`, `submitOnEnter`, `theme` (`light` or `dark`), `mentions` (`[{ kind, trigger }]`), `fileUrl` (`https://…/{fileId}`). All are optional. A second `init` starts a new field |
| `setValue` | `value`, or null to empty the field after sending |
| `setTheme` | `theme` |
| `focus`, `blur` | |
| `results` | Answers a `search`: its `requestId`, and `items` (`[{ id, label, detail? }]`) |

| From the page | |
| --- | --- |
| `ready` | `version`, 1 for these messages |
| `change` | `value`, `isEmpty` |
| `submit` | `value`, on Enter with `submitOnEnter`, or Cmd/Ctrl+Enter on a hardware keyboard |
| `height` | `height` of the content in CSS pixels, to size the WebView. Leave at least 300 more while it has focus, because menus open below the text and are cut off at its edge |
| `search` | `requestId`, `kind`, `query`. Answer with `results`. Searches wait for a pause in typing |
| `openLink` | `url` |
| `error` | `message`. After a failed `init` the page stays empty, so that nobody writes over a value it could not read |

Adding images from the page is not supported yet. Saved ones are shown.

## iOS

```swift
final class EditorBridge: NSObject, WKScriptMessageHandler {
  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    guard let json = message.body as? String else { return }
    // Decode json["type"].
  }
}

let configuration = WKWebViewConfiguration()
configuration.userContentController.add(EditorBridge(), name: "EditorBridge")
let webView = WKWebView(frame: .zero, configuration: configuration)
let page = Bundle.main.url(forResource: "editor", withExtension: "html")!
webView.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())

// To the page. An argument needs no escaping.
webView.callAsyncJavaScript("receiveFromApp(json)", arguments: ["json": json], in: nil, in: .page)
```

## Android

```kotlin
webView.settings.javaScriptEnabled = true
webView.addJavascriptInterface(object {
  @JavascriptInterface
  fun postMessage(json: String) { /* Not the main thread. */ }
}, "EditorBridge")
webView.loadUrl("file:///android_asset/editor.html")

// To the page. quote() turns the JSON into a JavaScript string.
webView.evaluateJavascript("receiveFromApp(${JSONObject.quote(json)})", null)
```

## Flutter

With [`webview_flutter`](https://pub.dev/packages/webview_flutter):

```dart
final controller = WebViewController()
  ..setJavaScriptMode(JavaScriptMode.unrestricted)
  ..addJavaScriptChannel('EditorBridge', onMessageReceived: (message) {
    final data = jsonDecode(message.message) as Map<String, dynamic>;
  })
  ..loadFlutterAsset('assets/editor.html');

// To the page. The second jsonEncode turns the JSON into a JavaScript string.
controller.runJavaScript('receiveFromApp(${jsonEncode(jsonEncode(data))})');
```

These snippets have not been run on a device yet.
