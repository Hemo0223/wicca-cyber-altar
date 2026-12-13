/*
 * 안드로이드 앱 전용 보조 스크립트 (웹 버전에는 넣지 않습니다)
 * 원래 HTML의 코드는 건드리지 않고, 앱에서만 필요한 두 가지를 덧붙입니다.
 *
 * 1. 뒤로가기 버튼: 열린 창(룬 점, 가이드, 원석 선택)이 있으면 닫습니다.
 * 2. 내보내기: 브라우저는 <a download>로 파일을 내려받지만 앱(WebView)에서는 그게 안 됩니다.
 *    그래서 내보내기 버튼이 만든 파일 내용을 가로채 안드로이드 저장 화면으로 넘깁니다.
 */
(function () {
    'use strict';

    window.__altarHandleBack = function () {
        var ids = ['crystal-modal', 'guide-modal', 'rune-modal'];
        for (var i = 0; i < ids.length; i++) {
            var el = document.getElementById(ids[i]);
            if (el && !el.classList.contains('hidden')) {
                el.classList.add('hidden');
                return true;
            }
        }
        return false;
    };

    if (!window.AltarAndroid) return;  // 일반 브라우저에서 열었을 때는 아무것도 바꾸지 않음

    var blobs = new Map();
    var originalCreate = URL.createObjectURL.bind(URL);
    var originalRevoke = URL.revokeObjectURL.bind(URL);

    URL.createObjectURL = function (obj) {
        var url = originalCreate(obj);
        if (obj instanceof Blob) blobs.set(url, obj);
        return url;
    };
    URL.revokeObjectURL = function (url) {
        blobs.delete(url);
        originalRevoke(url);
    };

    var originalClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
        var blob = this.hasAttribute('download') ? blobs.get(this.href) : null;
        if (!blob) return originalClick.call(this);
        var fileName = this.getAttribute('download') || 'my_cyber_altar.altar';
        blob.text().then(function (text) {
            window.AltarAndroid.saveFile(fileName, text);
        });
    };
})();
