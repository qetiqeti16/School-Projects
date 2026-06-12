document.querySelectorAll('nav a').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href').substring(1);
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      window.scrollTo({
        top: targetEl.offsetTop - 80,
        behavior: 'smooth'
      });
    }
  });
});

document.querySelectorAll('.back-to-top').forEach(btn => {
  btn.addEventListener('click', function(e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

const header = document.querySelector('.main-header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}, { passive: true });

const sections = document.querySelectorAll('.content-section');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.08 });

sections.forEach(section => revealObserver.observe(section));

const navLinks = document.querySelectorAll('nav a');
const allSections = document.querySelectorAll('section[id]');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === '#' + id) {
          link.style.color = 'var(--gold)';
        }
      });
    }
  });
}, { threshold: 0.4 });

allSections.forEach(sec => navObserver.observe(sec));



(function() {
    var DEFAULT = [{ title: "ზაქარია ფალიაშვილი — შემოქმედება", id: "bHDWrnlIqfQ" }];
    var videos = [];
    var current = 0;
    var player = null;
    var playerReady = false;
    var settings = { autoNext: true, shuffle: false, loopOne: false };
    var accentColor = "#b8963e";


    function loadData() {
      try {
        var params = new URLSearchParams(window.location.search);
        var vParam = params.get("v");
        if (vParam) {
          var decoded = JSON.parse(atob(vParam));
          if (Array.isArray(decoded) && decoded.length > 0) {
            videos = decoded;
            saveToStorage();
            return;
          }
        }
      } catch(e) {}
      // otherwise load from localStorage
      try {
        var stored = localStorage.getItem("pali_videos");
        if (stored) { videos = JSON.parse(stored); return; }
      } catch(e) {}
      videos = DEFAULT.slice();
    }

    function saveToStorage() {
      try { localStorage.setItem("pali_videos", JSON.stringify(videos)); } catch(e) {}
    }

    function loadSettings() {
      try {
        var s = localStorage.getItem("pali_settings");
        if (s) settings = Object.assign(settings, JSON.parse(s));
        var a = localStorage.getItem("pali_accent");
        if (a) { accentColor = a; applyAccent(a); }
      } catch(e) {}
    }

    function saveSettingsToStorage() {
      try { localStorage.setItem("pali_settings", JSON.stringify(settings)); } catch(e) {}
    }

    var tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);

    window.onYouTubeIframeAPIReady = function() {
      player = new YT.Player("ytPlayer", {
        height: "100%", width: "100%",
        videoId: videos[current] ? videos[current].id : "",
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onReady: function() { playerReady = true; },
          onStateChange: function(e) {
            if (e.data === YT.PlayerState.ENDED) {
              if (settings.loopOne) { player.seekTo(0); player.playVideo(); return; }
              if (!settings.autoNext) return;
              var next = settings.shuffle
                ? Math.floor(Math.random() * videos.length)
                : (current + 1) % videos.length;
              playAt(next, true);
            }
          }
        }
      });
      renderList();
      renderSpList();
    };

    function playAt(i, autoplay) {
      current = i;
      if (playerReady && videos[i]) {
        if (autoplay) player.loadVideoById(videos[i].id);
        else player.cueVideoById(videos[i].id);
      }
      renderList();
      renderSpList();
    }

    function renderList() {
      var list = document.getElementById("ytList");
      if (!list) return;
      list.innerHTML = "";
      for (var i = 0; i < videos.length; i++) {
        (function(i) {
          var row = document.createElement("div");
          row.className = "yt-item" + (i === current ? " active" : "");
          row.innerHTML = '<span class="yt-num">'+(i+1)+'</span><span class="yt-name">'+escHtml(videos[i].title)+'</span><span class="yt-play">▶</span>';
          row.onclick = function() { playAt(i, true); if(playerReady) player.playVideo(); };
          list.appendChild(row);
        })(i);
      }
    }

    window.renderSpList = function() {
      var list = document.getElementById("spList");
      if (!list) return;
      list.innerHTML = "";
      if (videos.length === 0) {
        list.innerHTML = '<p style="color:#555;font-size:13px;padding:0.5rem">სია ცარიელია — დაამატეთ ვიდეო</p>';
        return;
      }
      for (var i = 0; i < videos.length; i++) {
        (function(i) {
          var row = document.createElement("div");
          row.className = "sp-video-row";
          row.innerHTML =
            '<span class="sp-video-num">'+(i+1)+'</span>' +
            '<input class="sp-vname" type="text" value="'+escHtml(videos[i].title)+'" />' +
            '<button class="sp-btn gold" style="padding:4px 10px;font-size:12px" onclick="spPlay('+i+')">▶</button>' +
            '<button class="sp-btn" style="background:#2a2a2a;color:#888;padding:4px 9px;font-size:13px" onclick="moveUp('+i+')">↑</button>' +
            '<button class="sp-btn" style="background:#2a2a2a;color:#888;padding:4px 9px;font-size:13px" onclick="moveDown('+i+')">↓</button>' +
            '<button class="sp-btn red" style="padding:4px 10px;font-size:12px" onclick="removeVideo('+i+')">✕</button>';
          var inp = row.querySelector("input");
          inp.onblur = function() {
            if (this.value.trim()) { videos[i].title = this.value.trim(); saveToStorage(); renderList(); }
          };
          inp.onkeydown = function(e) { if (e.key === "Enter") this.blur(); };
          list.appendChild(row);
        })(i);
      }
    };

    window.spPlay = function(i) { playAt(i, true); if(playerReady) player.playVideo(); };

    window.addVideo = function() {
      var titleEl = document.getElementById("newTitle");
      var urlEl   = document.getElementById("newUrl");
      var msg     = document.getElementById("addMsg");
      var id      = getID(urlEl.value);
      if (!id) { msg.style.color="#ff6b6b"; msg.textContent="❌ სწორი YouTube ბმული ჩასვით"; return; }
      var title = titleEl.value.trim() || ("ვიდეო " + (videos.length + 1));
      videos.push({ title: title, id: id });
      saveToStorage();
      titleEl.value = ""; urlEl.value = "";
      msg.style.color="#6bff9e"; msg.textContent='✓ "'+title+'" დამატებულია!';
      setTimeout(function(){ msg.textContent=""; }, 3000);
      renderList(); renderSpList();
    };

    window.removeVideo = function(i) {
      if (videos.length === 1) { alert("მინიმუმ ერთი ვიდეო უნდა იყოს!"); return; }
      videos.splice(i, 1);
      if (current >= videos.length) current = videos.length - 1;
      saveToStorage(); renderList(); renderSpList();
    };
    window.moveUp = function(i) {
      if (i === 0) return;
      var t = videos[i]; videos[i] = videos[i-1]; videos[i-1] = t;
      if (current===i) current=i-1; else if(current===i-1) current=i;
      saveToStorage(); renderList(); renderSpList();
    };
    window.moveDown = function(i) {
      if (i === videos.length-1) return;
      var t = videos[i]; videos[i] = videos[i+1]; videos[i+1] = t;
      if (current===i) current=i+1; else if(current===i+1) current=i;
      saveToStorage(); renderList(); renderSpList();
    };
    window.clearAll = function() {
      if (!confirm("ნამდვილად გასუფთავდეს მთელი სია?")) return;
      videos = []; saveToStorage(); renderList(); renderSpList();
    };
    window.resetDefault = function() {
      if (!confirm("საწყის ვიდეოებზე დაბრუნება?")) return;
      videos = DEFAULT.slice(); current = 0; saveToStorage();
      if (playerReady) player.cueVideoById(videos[0].id);
      renderList(); renderSpList();
    };

    window.saveSettings = function() {
      settings.autoNext = document.getElementById("autoNext").checked;
      settings.shuffle  = document.getElementById("shuffle").checked;
      settings.loopOne  = document.getElementById("loopOne").checked;
      saveSettingsToStorage();
    };
    window.saveLabel = function() {
      var txt = document.getElementById("labelText").value.trim();
      if (txt) { document.getElementById("playerLabel").textContent = txt; }
    };
    window.changeAccent = function(color) {
      accentColor = color;
      applyAccent(color);
      try { localStorage.setItem("pali_accent", color); } catch(e) {}
    };
    function applyAccent(color) {
      document.querySelectorAll(".sp-title, .sp-section-title, .sp-tab.active").forEach(function(el){ el.style.color = color; });
      document.querySelectorAll(".sp-tab.active").forEach(function(el){ el.style.borderBottomColor = color; });
      document.getElementById("spOpenBtn").style.background = color;
      var style = document.getElementById("accentStyle");
      if (!style) { style = document.createElement("style"); style.id = "accentStyle"; document.head.appendChild(style); }
      style.textContent = ".sp-tab.active{color:"+color+"!important;border-bottom-color:"+color+"!important} #spOpenBtn{background:"+color+"!important} .sp-check input{accent-color:"+color+"} .sp-vname:focus{border-color:"+color+"} .sp-field input:focus{border-color:"+color+"}";
    }

    window.generateShareLink = function() {
      try {
        var encoded = btoa(JSON.stringify(videos));
        var url = window.location.origin + window.location.pathname + "?v=" + encoded;
        document.getElementById("shareLink").value = url;
        document.getElementById("shareLinkBox").style.display = "block";
      } catch(e) { alert("შეცდომა ბმულის გენერირებისას"); }
    };
    window.copyLink = function() {
      var inp = document.getElementById("shareLink");
      inp.select(); document.execCommand("copy");
      var msg = document.getElementById("copyMsg");
      msg.style.color="#6bff9e"; msg.textContent="✓ ბმული კოპირებულია!";
      setTimeout(function(){ msg.textContent=""; }, 3000);
    };

    window.openPanel = function() {
      document.getElementById("settingsPanel").style.display = "block";
      document.getElementById("spOpenBtn").style.display = "none";
      renderSpList();
    };
    window.closePanel = function() {
      document.getElementById("settingsPanel").style.display = "none";
      document.getElementById("spOpenBtn").style.display = "block";
    };

    window.showTab = function(id, btn) {
      document.querySelectorAll(".sp-tab-body").forEach(function(el){ el.style.display="none"; });
      document.querySelectorAll(".sp-tab").forEach(function(el){ el.classList.remove("active"); });
      document.getElementById(id).style.display = "block";
      btn.classList.add("active");
    };

    function getID(url) {
      url = url.trim();
      var m = url.match(/youtu\.be\/([^?&\s]+)/) || url.match(/[?&]v=([^?&\s]+)/);
      return m ? m[1] : null;
    }
    function escHtml(s) {
      return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    }

    document.addEventListener("keydown", function(e) {
      if ((e.target.id==="newUrl"||e.target.id==="newTitle") && e.key==="Enter") addVideo();
    });

    loadData();
    loadSettings();
    document.getElementById("autoNext").checked = settings.autoNext;
    document.getElementById("shuffle").checked   = settings.shuffle;
    document.getElementById("loopOne").checked   = settings.loopOne;

  })();