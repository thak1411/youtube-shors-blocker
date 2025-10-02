/**
 * Main Workflow
 */
var blockShorts = function () {
    // Shorts URL 체크
    if (!window.location.href.includes('/shorts/')) {
        return;
    }

    var content = document.querySelector('#content');
    if (content) {
        content.remove();
    }

    var new_content_wrap = document.querySelector('body > ytd-app');
    if (!new_content_wrap) {
        return;
    }

    var new_content = document.createElement('div');
    new_content.id = 'content';
    new_content.style = 'height: 100vh; display: flex; justify-content: center; align-items: center; font-size: 24px; font-weight: bold; color: white; background: black;';
    new_content.innerText = 'This is Youtube Shorts. You cannot watch this video.';

    new_content_wrap.appendChild(new_content);
};

/**
 * URL 변경 감지 및 처리
 */
var setupURLMonitoring = function() {
    var currentUrl = window.location.href;
    
    var handleURLChange = function() {
        if (currentUrl !== window.location.href) {
            currentUrl = window.location.href;
            setTimeout(blockShorts, 100); // DOM 업데이트 대기
        }
    };
    
    // History API 오버라이드
    var originalPushState = history.pushState;
    var originalReplaceState = history.replaceState;
    
    history.pushState = function() {
        originalPushState.apply(history, arguments);
        handleURLChange();
    };
    
    history.replaceState = function() {
        originalReplaceState.apply(history, arguments);
        handleURLChange();
    };
    
    // popstate 이벤트 (뒤로가기/앞으로가기)
    window.addEventListener('popstate', handleURLChange);
    
    // MutationObserver로 DOM 변경 감지 (백업 방법)
    var observer = new MutationObserver(function(mutations) {
        var urlChanged = false;
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                urlChanged = true;
            }
        });
        if (urlChanged) {
            handleURLChange();
        }
    });
    
    // ytd-app 요소가 있을 때 observer 시작
    var checkForYtdApp = function() {
        var ytdApp = document.querySelector('ytd-app');
        if (ytdApp) {
            observer.observe(ytdApp, {
                childList: true,
                subtree: true
            });
        } else {
            setTimeout(checkForYtdApp, 100);
        }
    };
    
    checkForYtdApp();
    
    // 초기 실행
    blockShorts();
};

// DOM이 준비되면 실행
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupURLMonitoring);
} else {
    setupURLMonitoring();
}

setupURLMonitoring();
blockShorts();