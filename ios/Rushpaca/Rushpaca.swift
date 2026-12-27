import UIKit
import SwiftUI
import WebKit
import AVFoundation

@main
struct RushpacaApp: App {
    init() {
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
    }
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)
        }
    }
}

struct GameView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        // Oyun ilk acilista telefonun dilini kullanir (Turkce degilse Ingilizce)
        let language = (Locale.preferredLanguages.first ?? "en").filter { $0.isLetter || $0 == "-" }
        config.userContentController.addUserScript(WKUserScript(source: "window.__sysLang='\(language)'", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let privacy = #"""
(()=>{const back=document.getElementById('closeSounds');if(!back)return;
const en=window.__LANG==='en';
const link=document.createElement('button'),box=document.createElement('dialog');
link.className='setting';link.textContent=en?'Privacy Policy ›':'Gizlilik Politikası ›';back.before(link);
box.style.cssText='width:90%;max-width:440px;background:#17282d;color:#fff5dd;border:0;border-top:5px solid #ff713e;font:clamp(13px,2vh,17px)/1.35 system-ui;padding:18px;pointer-events:auto;touch-action:pan-y;max-height:82vh;overflow:auto';
box.innerHTML=en?'<strong>Rushpaca · Privacy Policy</strong><p>Rushpaca works offline. It has no accounts, ads, analytics or tracking. The app collects no personal data and sends no data to third parties.</p><p>Scores, progress and preferences are stored only on your device. Deleting the app deletes them too.</p><p>If you email support, your address and message are used only to answer your request. You can ask for deletion at the same address.</p><p>tursucuerolcan2@gmail.com</p><button class="setting">Back</button>':'<strong>Rushpaca · Gizlilik Politikası</strong><p>Rushpaca çevrimdışı çalışır. Hesap, reklam, analiz veya takip sistemi kullanmaz. Uygulama kişisel veri toplamaz ve üçüncü taraflara veri göndermez.</p><p>Puanlar, ilerleme ve tercihler yalnızca cihazında tutulur. Uygulamayı sildiğinde yerel kayıtlar da silinir.</p><p>Destek için e-posta gönderirsen adresin ve mesajın yalnızca talebini yanıtlamak için kullanılır. Silme talebini aynı adrese iletebilirsin.</p><p>tursucuerolcan2@gmail.com</p><button class="setting">Geri dön</button>';
document.body.append(box);link.onclick=()=>box.showModal();box.querySelector('button').onclick=()=>box.close()})();
"""#
        config.userContentController.addUserScript(WKUserScript(source: privacy, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        config.userContentController.add(context.coordinator, name: "rushFeedback")
        config.allowsInlineMediaPlayback = true
        config.websiteDataStore = .default()
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.09, green: 0.16, blue: 0.18, alpha: 1)
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.allowsLinkPreview = false
        context.coordinator.web = web
        context.coordinator.load(web)
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        weak var web: WKWebView?

        override init() {
            super.init()
            // Baska uygulamadan donunce ses oturumunu ac ve oyunun sesini uyandir
            NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
                try? AVAudioSession.sharedInstance().setActive(true)
                self?.web?.evaluateJavaScript("window.rpResumeAudio && window.rpResumeAudio()", completionHandler: nil)
            }
            NotificationCenter.default.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] note in
                guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                      AVAudioSession.InterruptionType(rawValue: raw) == .ended else { return }
                try? AVAudioSession.sharedInstance().setActive(true)
                self?.web?.evaluateJavaScript("window.rpResumeAudio && window.rpResumeAudio()", completionHandler: nil)
            }
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.frameInfo.isMainFrame, message.name == "rushFeedback",
                  let action = message.body as? String else { return }
            let style: UIImpactFeedbackGenerator.FeedbackStyle
            switch action {
            case "jump", "puff": style = .medium
            case "burst", "hit": style = .heavy
            case "spit", "land": style = .light
            default: return
            }
            UIImpactFeedbackGenerator(style: style).impactOccurred()
        }

        func load(_ web: WKWebView) {
            guard let url = Bundle.main.url(forResource: "index", withExtension: "html") else {
                assertionFailure("Missing bundled game")
                return
            }
            web.loadFileURL(url, allowingReadAccessTo: url)
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            load(webView)
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            decisionHandler(navigationAction.request.url?.isFileURL == true ? .allow : .cancel)
        }
    }
}
