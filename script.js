const phone = document.querySelector('.phone');
    const front = document.querySelector('.front');

    document.querySelector('.flip-btn').addEventListener('click', function () {
      phone.classList.toggle('flipped');
    });
    
    let lastTap = 0;
    front.addEventListener('pointerup', function (e){
      if(e.target.closest('.panel, .pin-screen, .lock-btn')) return;
        const now = Date.now();
        if (now - lastTap < 350){
            tryUnlock();
        }
        lastTap = now;
    });

    const appTitle = document.querySelector('.app-title');
    
    document.querySelector('.home-bar').addEventListener('click', function () {
      stopCamera();
      front.classList.remove('app-open');
    });

    function updateClock(){
      const now = new Date();
      const time = now.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'});
      const date = now.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'});
      const hour = now.getHours();

      let greeting = 'Good evening';
      if (hour < 12) greeting = 'Good morning';
      else if (hour < 18) greeting ='Good afternoon';

      document.querySelector('.status-bar span').textContent = time;
      document.querySelector('.time').textContent = time.replace(':', '\n');
      document.querySelector('.date').textContent = date;
      document.querySelector('.widget-time').textContent = time;
      document.querySelector('.widget-date').textContent = date;
      document.querySelector('.greet').textContent = greeting;
    }

    updateClock();
    setInterval(updateClock, 1000);

    const notesInput =  document.querySelector('.notes-input');
    const appBody = document.querySelector('.app-body');

    notesInput.value = localStorage.getItem('marsians-note') || '';

    notesInput.addEventListener('input', function(){
        localStorage.setItem('marsians-note', notesInput.value);
    });

   

    document.querySelector('.power').addEventListener('click', function(){
      front.classList.remove('app-open');
      
      const pinScreen = front.querySelector('.pin-screen');
      if (pinScreen) pinScreen.remove();
      else if (front.classList.contains('locked')) tryUnlock();
      else front.classList.add('locked');
    });


    let volume = 5;
    let hudTimer;
    const hud = document.querySelector('.volume-hud');
    const volFill = document.querySelector('.vol-fill');
    const volLabel = document.querySelector('.vol-label');

    document.querySelector('.volume').addEventListener('click', function(e){
      const rect = this.getBoundingClientRect();
      if (e.clientY< rect.top + rect.height / 2){
        volume = Math.min(10, volume + 1);
      } else {
        volume = Math.max(0, volume - 1);
      }
      volFill.style.width = volume * 10 + '%';
      volLabel.textContent = volume === 0 ? 'Muted' : 'Volume';
      hud.classList.add('show');
      clearTimeout(hudTimer);
      hudTimer = setTimeout(function (){
        hud.classList.remove('show');
      }, 1500);
    });

    for (let z = -14; z <= 14; z += 2) {
     const slice = document.createElement('div');
     slice.className = 'slice';
     slice.style.transform = 'translateZ(' + z + 'px)';
     phone.appendChild(slice);
    }

    const rotor = document.querySelector('.rotor');
    let rotX = 0, rotY = 0, dragging = false;
    let startX = 0, startY = 0, baseX = 0, baseY = 0;
    document.body.addEventListener('pointerdown', function(e){
      if(e.target.closest('.phone') || e.target.closest('.flip-btn')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      baseX = rotX;
      baseY = rotY;
    });

    window.addEventListener('pointermove', function(e){
      if (!dragging) return;
      rotY = baseY + (e.clientX - startX) * 0.4;
      rotX = Math.max(-40, Math.min(40, baseX - (e.clientY - startY) * 0.4));
      rotor.style.transform = 'rotateX('+ rotX + 'deg) rotateY(' + rotY + 'deg)';
    });

    window.addEventListener('pointerup', function(){
      dragging = false;
    });
    const notesPanel = document.querySelector('.notes-panel');
    const controlPanel = document.querySelector('.control-panel');
    const statusBar = document.querySelector('.status-bar');

    function closePanels() {
      notesPanel.classList.remove('open');
      controlPanel.classList.remove('open');
    }

    let swipeStart = null;
    statusBar.addEventListener('pointerdown', function(e){
      swipeStart = { x:e.clientX, y:e.clientY };
    });
    window.addEventListener('pointerup', function(e){
      if (!swipeStart) return;
      if (e.clientY - swipeStart.y > 40) {
        const box = statusBar.getBoundingClientRect();
        const leftHalf = swipeStart.x < box.left + box.width / 2;
        closePanels();
        (leftHalf ? notesPanel : controlPanel).classList.add('open');
      }
      swipeStart = null;
    });

    document.querySelectorAll('.panel-close').forEach(function (bar){
      bar.addEventListener('click', closePanels);
    });
    document.querySelector('.power').addEventListener('click', closePanels);

    const notifications = [
      {app: 'Messages', text: 'Hello'},
      {app: 'Fitness', text: 'You have reached 1000 step goals!'},
      {app: 'System', text: 'Battery fully charged'}
    ];

    const notifViews = [
      {box: document.querySelector('.notif-list'), max: 20 },
      {box: document.querySelector('.lock-notifs'), max: 3}
    ];

    function renderNotifications() {
      notifViews.forEach(function (view) {
        view.box.textContent = '';
        notifications.slice(0, view.max).forEach(function (item){
          const card = document.createElement('div');
          card.className = 'notif';
          const app = document.createElement('div');
          app.className = 'row-sub';
          app.textContent = item.app;
          const text = document.createElement('div');
          text.textContent = item.text;
          card.appendChild(app);
          card.appendChild(text);
          view.box.appendChild(card);
        });
        if (notifications.length === 0 && view.box.classList.contains('notif-list')) {
          view.box.textContent = 'No notifications';
        }
      });
    }

    const toggled = {};
    const banner = document.querySelector('.banner')
    let bannerTimer;

    function showBanner(app, text) {
      banner.textContent = '';
      const title = document.createElement('div');
      title.className = 'row-sub';
      title.textContent = app;
      const body = document.createElement('div');
      body.textContent = text;
      banner.appendChild(title);
      banner.appendChild(body);
      banner.classList.add('show');
      clearTimeout(bannerTimer);
      bannerTimer = setTimeout(function(){
        banner.classList.remove('show');
      }, 3000); 
    }

    function addNotification(app, text) {
      notifications.unshift({app: app, text: text});
      renderNotifications();
      if (!toggled['Do not disturb']) showBanner(app,text);
    }

    document.querySelector('.clear-btn').addEventListener('click', function(){
      notifications.length = 0;
      renderNotifications();
    });

    renderNotifications();

    document.querySelectorAll('.toggle').forEach(function (button){
      button.addEventListener('click', function(){
        const isOn = button.classList.toggle('on');
        const name = button.textContent;
        toggled[name] = isOn;

        const icon = document.querySelector('.status-icon[data-icon="' +name + '"]');
        if (icon) icon.hidden = !isOn;

        if (button.classList.contains('torch')){
          document.querySelector('.flash').classList.toggle('on', isOn);
          addNotification('Torch', isOn ? 'Torch is on' : 'Torch turned off');
        }
      });
    });
    document.querySelector('.brightness').addEventListener('input', function(e){
      document.querySelector('.dimmer').style.opacity = 1 -e.target.value / 100;
    });

    function togglePanel(panel) {
      const wasOpen = panel.classList.contains('open');
      closePanels();
      if(!wasOpen) panel.classList.add('open');
    }

    document.querySelector('#show-notes').addEventListener('click', function(){
      togglePanel(notesPanel);
    });
    document.querySelector('#show-control').addEventListener('click', function(){
      togglePanel(controlPanel);
    });

    const apps = {};
    function openApp(name) {
        appTitle.textContent = name;
        notesInput.style.display = 'none';
        appBody.style.display = 'block';
        appBody.textContent = '';
        if (apps[name]) {
            apps[name](appBody);
        } else {
            appBody.textContent = 'Coming soon';
        }
        front.classList.add('app-open');
    }

    apps.Notes = function(){
        notesInput.style.display = 'block';
        appBody.style.display = 'none';
    };

    const PHOTO_KEY = 'marsians-photos';

    function getPhotos() {
      try {
        return JSON.parse(localStorage.getItem(PHOTO_KEY)) ||[];
      } catch (e) {
        return [];
      }
    }

    function setPhotos(photos) {
      try {
        localStorage.setItem(PHOTO_KEY, JSON.stringify(photos));
        return true;
      } catch (e) {
        return false;
      }
    }

    function savePhoto(photo){
      const photos = getPhotos();
      photos.unshift(photo);
      return setPhotos(photos);
    }

    

    let cameraStream = null;

    function stopCamera() {
      if (cameraStream) {
        cameraStream.getTracks().forEach(function (track){ track.stop(); });
        cameraStream = null;
      }
    }

  
    const MAX_TOTAL = 100 * 1024 * 1024;
    const tracks = [];
    const player = new Audio();
    let currentTrack = -1;

    function totalSize() {
      return tracks.reduce(function (sum, t){return sum + t.size; }, 0);
    }

    let db = null;

    function openDB() {
      return new Promise(function(resolve, reject){
        const req = indexedDB.open('marsians-music', 1);
        req.onupgradeneeded = function() {
          req.result.createObjectStore('songs',{keyPath: 'id', autoIncrement: true });
        };
        req.onsuccess = function () { db = req.result; resolve(db); }
        req.onerror = function () { reject(req.error); };
      });
    }

    function wrap(request) {
      return new Promise(function (resolve, reject) {
        request.onsuccess = function () { resolve(request.result); };
        request.onerror = function () { reject(request.error); };
      });
    }

    function songStore(mode) {
      return db.transaction('songs', mode).objectStore('songs');
    }

    function dbAll()       { return wrap(songStore('readonly').getAll()); }
    function dbPut(song)   { return wrap(songStore('readwrite').put(song)); }
    function dbDelete(id)  { return wrap(songStore('readwrite').delete(id)); }

    function upgradeSong(song) {
      if (song.artist !== undefined) return Promise.resolve(song);
      return readTags(song.blob).then(function (tags){
        song.cover = tags.cover;
        song.artist = tags.artist;
        song.tagTitle = tags.tagTitle;
        return dbPut(song).then(function () { return song; });
      });
    }

    function loadLibrary() {
      return dbAll().then(function (songs) {
        return Promise.all(songs.map(upgradeSong));
      }).then(function (songs){
        songs.forEach(function (song){
          song.url = URL.createObjectURL(song.blob);
          if (song.cover) song.coverUrl = URL.createObjectURL(song.cover);
          tracks.push(song);
        });
      });
    }

    const ready = openDB().then(loadLibrary).catch(function (){
      showBanner('Music', 'Could not open your library');
    });

    function readTags(file) {
      return new Promise(function (resolve){
        const empty = {
          cover: null,
          artist:null,
          tagTitle: null
        };
        if (!window.jsmediatags) { resolve(empty); return; }
        window.jsmediatags.read(file, {
          onSuccess: function (tag) {
            const t = tag.tags;
            let cover = null;
            if (t.picture) {
              cover = new Blob([new Uint8Array(t.picture.data)], {type: t.picture.format });
            }
            resolve({ cover: cover, artist: t.artist || null, tagTitle: t.title || null });
          },
          onError: function() { resolve(empty); }
        });
      });
    }

    function addFiles(fileList) {
      let running = totalSize();

      const jobs = Array.from(fileList).map(function (file) {
        if (!file.name.toLowerCase().endsWith('.mp3')) {
          showBanner('Music',file.name + ' is not an .mp3');
          return Promise.resolve();
        }
        if (running + file.size > MAX_TOTAL) {
          showBanner('Music', 'Files above 100MB limit!');
          return Promise.resolve();
        }
        running += file.size;

        const song = {
          title: file.name.replace(/\.mp3$/i, ''),
          size: file.size,
          blob: file,
          added: Date.now(),
          plays: 0,
          lastPlayed: null,
          favourite: false,
          cover: null
        };

        return readTags(file).then(function (tags) {
          song.cover = tags.cover;
          song.artist = tags.artist;
          song.tagTitle = tags.tagTitle;
          return dbPut(song);
        }).then(function (id) {
          song.id = id;
          song.url = URL.createObjectURL(file);
          if (song.cover) song.coverUrl = URL.createObjectURL(song.cover);
          tracks.push(song);
        }).catch(function () {
          showBanner('Music', 'Could not save' + file.name);
        });
      });

      return Promise.all(jobs);
    }

    function playTrack(index) {
      currentTrack = index;
      player.src = tracks[index].url;
      notify();
      player.play().catch(function(){
        showBanner('Music', 'Could not play this file');
      });
    }

    function togglePlay() {
      if (currentTrack === -1) {
        if (tracks.length) playTrack(0);
        return;
      }
      if (player.paused) {player.play(); } else {player.pause(); }
    }

    function playNext() {
      if (!tracks.length) return;
      playTrack((currentTrack + 1) % tracks.length);
    }

    function playPrev() {
      if (!tracks.length) return;
      playTrack((currentTrack - 1 + tracks.length) % tracks.length);
    }

    player.onended = playNext;

    function fmt(sec) {
      if (!isFinite(sec)) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return m + ':' + (s < 10 ? '0' : '') + s;
    }

    function makeBtn(label, onClick) {
      const b = document.createElement('button');
      b.className = 'np-btn';
      b.textContent = label;
      b.addEventListener('click', onClick);
      return b;
    }

    const suscribers = [];

    function suscribe(el, fn) {
      suscribers.push({ el: el, fn: fn});
    }

    function notify() {
      for (let i = suscribers.length -1; i >= 0; i--) {
        if (!suscribers[i].el.isConnected) suscribers.splice(i, 1);
        else suscribers[i].fn();
      }
    }

    player.onplay = notify;
    player.onpause = notify;
    player.ontimeupdate = notify;
    player.onloadedmetadata = notify;
    player.onvolumechange = notify;

    function songTitle(song){
      return song.tagTitle || song.title;
    }

    function buildCard() {
      const card = document.createElement('div');
      card.className = 'now-playing';

      const disc = document.createElement('div');
      disc.className = 'disc';

      const eq = document.createElement('div');
      eq.className = 'eq';
      for (let i = 0; i < 4; i++) eq.appendChild(document.createElement('span'));

      const title = document.createElement('div');
      title.className = 'np-title';

      const bar = document.createElement('div');
      bar.className = 'np-bar';
      const fill = document.createElement('div');
      fill.className = 'np-fill';
      bar.appendChild(fill);

      const time = document.createElement('div');
      time.className = 'np-time';

      const controls = document.createElement('div');
      controls.className = 'np-controls';
      const playBtn = makeBtn('▶', togglePlay);
      controls.append(makeBtn('⏮', playPrev), playBtn, makeBtn('⏭', playNext));

      card.append(disc, eq, title, bar, time, controls);

      function sync(){
        title.textContent = currentTrack === -1 ? 'Nothing Playing': songTitle(tracks[currentTrack]);
        card.classList.toggle('playing', !player.paused);
        playBtn.textContent = player.paused ? '▶' : '⏸';
        const pct = player.duration ? (player.currentTime / player.duration) * 100 : 0;
        fill.style.width = pct + '%';
        time.textContent = fmt(player.currentTime) + ' / ' + fmt(player.duration);
      }

      suscribe(card, sync);
      sync();
      return card;
    }

    document.querySelector('.control-panel').insertBefore(buildCard(), document.querySelector('.control-panel .home-bar'));
    let artMode = localStorage.getItem('marsians-art-mode') || 'cover';

    function openNowPlaying(screen) {
      const page = document.createElement('div');
      page.className = 'np-page';

      const bg = document.createElement('div');
      bg.className = 'np-bg';

      const back = document.createElement('button');
      back.className = 'np-back';
      back.textContent = 'back';

      const pill = document.createElement('div');
      pill.className = 'np-pill';
      const highlight = document.createElement('div');
      highlight.className = 'np-pill-thumb';
      const coverTab = document.createElement('button');
      coverTab.textContent = 'Cover';
      const discTab = document.createElement('button');
      discTab.textContent = 'Disc';
      pill.append(highlight, coverTab, discTab);

      const art = document.createElement('div');
      art.className = 'np-art';
      const coverImg = document.createElement('img');
      coverImg.className = 'np-cover';
      const disc = document.createElement('div');
      disc.className = 'disc-big';
      art.append(coverImg, disc);

      const title = document.createElement('div');
      title.className = 'np-title';
      const artist = document.createElement('div');
      artist.className = 'np-artist';

      const seek = document.createElement('input');
      seek.type = 'range';
      seek.min = 0;
      seek.max = 1000;
      seek.value = 0;
      seek.className = 'np-seek';

      const time = document.createElement('div');
      time.className = 'np-time';

      const controls = document.createElement('div');
      controls.className = 'np-controls';
      const playBtn = makeBtn('▶', togglePlay);
      controls.append(makeBtn('⏮', playPrev), playBtn, makeBtn('⏭', playNext));

      const volRow = document.createElement('div');
      volRow.className = 'np-vol-row';
      const vol = document.createElement('input');
      vol.type = 'range';
      vol.min = 0;
      vol.max = 1;
      vol.step = 0.01;
      vol.className = 'np-vol';
      volRow.append('🔈', vol);

      page.append(bg, back, pill, art, title, artist, seek, time, controls, volRow);

      let shownCover = null;
      let seeking = false;

      function sync(){
        const song = tracks[currentTrack];
        const hasCover = !!(song && song.coverUrl);
        const mode = hasCover ? artMode : 'disc';

        page.classList.toggle('playing', !player.paused);
        title.textContent = song ? songTitle(song) : 'Nothing Playing';
        artist.textContent = song && song.artist ? song.artist : '';

        const url = hasCover ? song.coverUrl : null;
        if (url !== shownCover) {
          shownCover = url;
          if (url) coverImg.src = url; else coverImg.removeAttribute('src');
          bg.style.backgroundImage = url ? 'url("' + url + '")' : 'none';
        }
        coverImg.style.display = mode === 'cover' ? 'block' : 'none';
        disc.style.display = mode === 'disc' ? 'block' : 'none';

        pill.classList.toggle('disc-mode', mode === 'disc');
        pill.classList.toggle('disabled', !hasCover);
        coverTab.classList.toggle('on', mode === 'cover');
        discTab.classList.toggle('on', mode === 'disc');

        playBtn.textContent = player.paused ? '▶' : '⏸';
        if (!seeking) seek.value = player.duration ? (player.currentTime / player.duration) * 1000 : 0;
        time.textContent = fmt(player.currentTime) + ' / ' + fmt(player.duration);
        vol.value = player.volume;
      }

      function setMode(mode) {
        const song = tracks[currentTrack];
        if (!(song && song.coverUrl)) return;
        artMode = mode;
        localStorage.setItem('marsians-art-mode', mode);
        sync();
      }

      function closePage() {
        page.classList.remove('open');
        setTimeout(function (){ page.remove(); }, 250);
      }

      back.addEventListener('click', closePage);
      coverTab.addEventListener('click', function() { setMode('cover'); });
      discTab.addEventListener('click', function() { setMode('disc'); });

      let startX = null;
      pill.addEventListener('pointerdown', function(e){
        startX = e.clientX;
        pill.setPointerCapture(e.pointerId);
      });
      pill.addEventListener('pointerup', function (e){
        if (startX === null) return;
        const dx = e.clientX - startX;
        startX = null;
        if (dx > 20) setMode('disc');
        else if (dx < -20) setMode('cover');
        else{
          const r = pill.getBoundingClientRect();
          setMode(e.clientX < r.left + r.width / 2 ? 'cover' : 'disc');
        }
      });

      seek.addEventListener('pointerdown', function() { seeking = true; });
      seek.addEventListener('input', function() {
        if (player.duration) player.currentTime = (seek.value / 1000) * player.duration;
      });
      seek.addEventListener('change', function () {seeking = false; });
      seek.addEventListener('pointerup', function () { seeking = false });

      vol.addEventListener('input', function() { player.volume = Number(vol.value); });

      suscribe(page, sync);
      screen.appendChild(page);
      sync();
      void page.offsetWidth;
      page.classList.add('open');
    }

    window.addEventListener('dragover', function(e) { e.preventDefault(); });
    window.addEventListener('drop', function (e){ e.preventDefault(); });

    apps.Camera = function (screen) {
      const video = document.createElement('video');
      video.className = 'cam-video';
      video.autoplay = true;
      video.playsInline = true;
      video.muted = true;
      screen.appendChild(video);

      const shutter = document.createElement('button');
      shutter.className = 'shutter';
      screen.appendChild(shutter);

      const thumb = document.createElement('img');
      thumb.className = 'cam-thumb';
      screen.appendChild(thumb);

      const flash = document.createElement('div');
      flash.className = 'cam-flash';
      screen.appendChild(flash);

      shutter.addEventListener('click', function(){
        if (!video.videoWidth) return;

        const canvas =  document.createElement('canvas');
        canvas.width = 480;
        canvas.height = Math.round(video.videoHeight * 480 / video.videoWidth);
        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

        const photo = canvas.toDataURL('image/jpeg', 0.7);
        
        if (savePhoto(photo)) {
          thumb.src = photo;
          showBanner('Camera', 'Photo saved');
        } else {
          showBanner('Camera', 'Storage full delete some photos');
        }

        flash.classList.add('on');
        setTimeout(function (){
          flash.classList.remove('on');
        }, 120);
      });

      navigator.mediaDevices.getUserMedia({video: true})
      .then(function(stream) {
        const stillOnCamera = front.classList.contains('app-open') && appTitle.textContent === 'Camera';
        if (!stillOnCamera) {
          stream.getTracks().forEach(function (t) { t.stop(); });
          return;
        }
        cameraStream = stream;
        video.srcObject = stream;
      })
      .catch(function() { screen.textContent = 'Camera unavailable'; });
    };

    apps.Gallery = function (screen) {

      function render() {
        screen.textContent = '';
        const photos = getPhotos();

        if (photos.length === 0) {
          screen.textContent = 'No photos yet';
          return;
        }

        const grid = document.createElement('div');
        grid.className = 'gallery-grid';

        photos.forEach(function (src, index){
          const img = document.createElement('img');
          img.src = src;
          img.className = 'gallery-photo';
          img.addEventListener('click', function(){ openViewer(photos, index); });
          grid.appendChild(img);
        });

        screen.appendChild(grid);
      }



      function openViewer(photos, index) {
        screen.textContent = '';

        const big = document.createElement('img');
        big.src = photos[index];
        big.className = 'viewer-photo';
        
        const back = document.createElement('button');
        back.textContent = 'Back';
        back.className = 'viewer-btn';
        back.addEventListener('click', render);

        const del = document.createElement('button');
        del.textContent = 'Delete';
        del.className = 'viewer-btn danger';
        del.addEventListener('click', function(){
          photos.splice(index, 1);
          setPhotos(photos);
          render();
        });

        screen.append(big, back, del);
      }

      render();
    };

    apps.Music = function (screen) {
      const picker = document.createElement('input');
      picker.type = 'file';
      picker.accept = '.mp3,audio/mpeg';
      picker.multiple = true;
      picker.addEventListener('change', function(){
        addFiles(picker.files).then(render);
      });

      function render() {
        screen.textContent = '';
        screen.appendChild(buildCard());

        const openBtn = document.createElement('button');
        openBtn.className = 'np-open';
        openBtn.textContent = 'Open full player';
        openBtn.addEventListener('click', function () { openNowPlaying(screen); });
        screen.appendChild(openBtn);

        const zone = document.createElement('div');
        zone.className = 'drop-zone';
        zone.textContent = tracks.length === 0
        ? '📁 Drop .mp3 files here or tap to import'
        : '+ Add more songs';

        zone.addEventListener('click', function (){ picker.click(); });
        zone.addEventListener('dragover', function (e) { e.preventDefault(); zone.classList.add('over'); });
        zone.addEventListener('dragleave', function() { zone.classList.remove('over'); });
        zone.addEventListener('drop', function(e){
          e.preventDefault();
          zone.classList.remove('over');
          addFiles(e.dataTransfer.files).then(render);
        });
        screen.appendChild(zone);

        const used = document.createElement('div');
        used.className = 'storage-note';
        used.textContent = (totalSize() / 1048576).toFixed(1) + ' / 100 MB used';
        screen.appendChild(used);

        tracks.forEach(function (track, index){
          const row = document.createElement('div');
          row.className = 'track';
          row.textContent = track.title;
          row.addEventListener('click', function(){ playTrack(index); });
          screen.appendChild(row);
        });
      }

      ready.then(render);
    };

    const wallpapers = {
      Charcoal: 'var(--bg)',
      Dusk: 'linear-gradient(160deg, #5a4a6b, #1f1c1a)',
      Peach: 'linear-gradient(160deg, #7a5646, #1f1c1a)',
      Sage: 'linear-gradient(160deg, #4d6358, #1f1c1a)',
      Sky: 'linear-gradient(160deg, #4a5a7a, #1f1c1a)'
    };

    function setWallpaper(name) {
      if(!wallpapers[name]) name = 'Charcoal';
      front.style.setProperty('--wallpaper', wallpapers[name]);
      localStorage.setItem('marsians-wallpaper', name);
      markSelectedSwatch();
    }
    setWallpaper(localStorage.getItem('marsians-wallpaper'));

    function markSelectedSwatch() {
      const current = localStorage.getItem('marsians-wallpaper');
      document.querySelectorAll('.swatch').forEach(function (swatch){
        swatch.classList.toggle('selected', swatch.title === current);
      });
    }
   const settingsPages = {};
   
   settingsPages.Wallpaper = function (screen){
    const row = document.createElement('div');
    row.className = 'swatch-row';
    Object.keys(wallpapers).forEach(function (name){
      const swatch = document.createElement('button');
      swatch.className = 'swatch';
      swatch.title = name;
      swatch.style.background = wallpapers[name];
      swatch.addEventListener('click', function(){
        setWallpaper(name);
      });
      row.appendChild(swatch);
    });
    screen.appendChild(row);
    markSelectedSwatch();
   };

   settingsPages['About Phone'] = function (screen) {
    [['Model', 'Marsians x12e'], ['Software', ' x12-OS'], ['Build', 'Version 1.0']].forEach(function (item){
      const row = document.createElement('div');
      row.className = 'info-row';
      row.textContent = item[0] + ': ' + item[1];
      screen.appendChild(row);
    });
   };

   settingsPages['Screen Lock'] = function (screen) {
    if(!getPinInfo()){
      screen.appendChild(makeRow('Set PIN', '4 numbers', function (){
        const pin = prompt('New 4-digit PIN');
        if (!/^\d{4}$/.test(pin)) return;
        setPin(pin).then(function () {
          showSettingsPage(screen, 'Screen Lock');
        });
      }));
    } else {
      screen.appendChild(makeRow(' Remove PIN ', ' Needs your PIN', function () {
        checkPin(prompt('Current PIN')).then(function(correct) {
          if (!correct) return;
          removePin();
          showSettingsPage(screen, 'Screen Lock');
        });
      }));
    }
    const glowOn = localStorage.getItem('marsians-glow') !== 'off';
    screen.appendChild(makeRow('Key glow', glowOn ? 'On (tap to turn off)' : 'Off (tap to turn on)', function () {
      localStorage.setItem('marsians-glow', glowOn ? 'off' : 'on' );
      showSettingsPage(screen, 'Screen Lock');
    }));
   };

   function showSettingsMenu(screen){
    screen.textContent = '';
    appTitle.textContent = 'Settings';
    Object.keys(settingsPages).forEach(function (name){
      const row = document.createElement('button');
      row.className = 'menu-row';
      row.textContent = name;
      row.addEventListener('click', function (){
        showSettingsPage(screen, name);
      });
      screen.appendChild(row);
    });
   }

   function showSettingsPage(screen, name) {
    screen.textContent = '';
    appTitle.textContent = name;
    const back = document.createElement('button');
    back.className = 'back-btn';
    back.textContent = '\u2039 Settings';
    back.addEventListener('click', function(){
      showSettingsMenu(screen);
    });
    screen.appendChild(back);
    settingsPages[name](screen);
   }

   apps.Settings = function (screen) {
    showSettingsMenu(screen);
   };
   const contacts = [
    {name: "Jessica", number: '+237123456789'},
    {name: "Mumsie", number: '+237987654321'},
    {name: "Derby", number: '+237678693149'},
    {name: "Me(You)", number: '+237689409153'}
   ];

   function getRecents() {
    const saved = localStorage.getItem('recents');
    return saved ? JSON.parse(saved) : [];
   }

   function  addRecent(number) {
    const recents = getRecents();
    recents.unshift({
      number: number,
      time: new Date().toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'})
    });
    localStorage.setItem('recents', JSON.stringify(recents.slice(0, 6)));
   }

   function nameFor(number) {
    const match = contacts.find(function (contact){
      return contact.number === number;
    });
    return match ? match.name : number;
   }

   apps.Browser = function(screen){
    screen.textContent = '';
    const logo = document.createElement('div');
    logo.className = 'web-logo';
    logo.textContent  = 'marsians';
    const box = document.createElement('input');
    box.className = 'chat-input web-box';
    box.placeholder = 'Search Here';
    const row = document.createElement('div');
    row.className = 'web-links';

    function go(text){
      text = text.trim();
      if (text === '') return;
      const isAddress = text.includes('.') && !text.includes(' ');
      window.open(isAddress ? 'https://' + text
        : 'https://www.google.com/search?q=' +encodeURIComponent(text));
      box.value = '';  
    }

    box.addEventListener('keydown', function(e){
      if (e.key === 'Enter') go(box.value);
    });

    ['youtube.com', 'github.com', 'instagram.com'].forEach(function(site){
      const tile = document.createElement('button');
      tile.textContent = site.split('.')[0];
      tile.addEventListener('click', function(){ go(site); });
      row.appendChild(tile);
    });

    screen.append(logo, box, row);
   };
   const themes = {
    Clay:   ['#d9a384', '#1f1c1a', '#2b2724', '#38322e'],
    Plum:   ['#b794e0', '#1d1824', '#2a2333', '#372e43'],
    Ocean:  ['#7fb3d5', '#151d24', '#1f2a34', '#2a3845'],
    Forest: ['#94bf8a', '#171e18', '#222c23', '#2d3a2e']
   };

   function setTheme(name){
    if (!themes[name]) name = 'Clay';
    ['--accent', '--bg', '--card', '--raised'].forEach(function(nickname, i){
      document.documentElement.style.setProperty(nickname, themes[name][i]);
    });
    localStorage.setItem('marsians-theme', name);
   }

   setTheme(localStorage.getItem('marsians-theme'));

   settingsPages.Theme = function(screen){
    Object.keys(themes).forEach(function(name){
      screen.appendChild(makeRow(name, 'Tap to apply', function() { setTheme(name); }));
    });
   };

   function makeRow(title, subtitle, onClick) {
    const row = document.createElement('button');
    row.className = 'menu-row';
    const top = document.createElement('div');
    top.textContent = title;
    const sub = document.createElement('div');
    sub.className = 'row-sub';
    sub.textContent = subtitle;
    row.appendChild(top);
    row.appendChild(sub);
    row.addEventListener('click', onClick);
    return row;
   }

   function placeCall(screen, number) {
    addRecent(number);
    screen.textContent = '';
    appTitle.textContent = 'Calling';
    const name = document.createElement('div');
    name.className = 'call-name';
    name.textContent = nameFor(number);
    const status = document.createElement('div');
    status.className = 'row-sub';
    status.textContent = 'Calling...';
    const end = document.createElement('button');
    end.className = 'call-btn end';
    end.textContent = 'End call';
    end.addEventListener('click', function (){
      showPhoneTab(screen, 'Keypad');
    });
    screen.appendChild(name);
    screen.appendChild(status);
    screen.appendChild(end);
   };

   const phoneTabs = {};

   function showPhoneTab(screen, tab) {
    screen.textContent = '';
    appTitle.textContent = 'Phone';
    const bar = document.createElement('div');
    bar.className = 'tabs';
    Object.keys(phoneTabs).forEach(function (name){
      const button = document.createElement('button');
      button.className = 'tab';
      button.textContent = name;
      button.classList.toggle('active', name === tab);
      button.addEventListener('click', function (){
        showPhoneTab(screen, name);
      });
      bar.appendChild(button);
    });
    screen.appendChild(bar);
    const body = document.createElement('div');
    screen.appendChild(body);
    phoneTabs[tab](body, screen);
   }

   phoneTabs.Recents = function (body, screen){
    const recents = getRecents();
    if (recents.length === 0){
      body.textContent = 'No recent Calls';
      return;
    }

    recents.forEach(function (item){
      body.appendChild(makeRow(nameFor(item.number), 'Outgoing \u00B7' + item.time, function(){
        placeCall(screen, item.number);
      }));
    });
   };

   phoneTabs.Contacts = function (body, screen) {
    contacts.forEach(function(contact){
      body.appendChild(makeRow(contact.name, contact.number, function(){
        placeCall(screen, contact.number);
      }));
    });
   };

   phoneTabs.Keypad = function(body, screen) {
    let number = '';
    const display = document.createElement('div');
    display.className = 'dial-display';
    const pad = document.createElement('div');
    pad.className = 'keypad';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].forEach(function (digit){
      const key = document.createElement('button');
      key.className = 'key';
      key.textContent = digit;
      key.addEventListener('click', function (){
        number += digit;
        display.textContent = number;
      });
      pad.appendChild(key);
    });
    const actions = document.createElement('div');
    actions.className = 'call-row';
    const del = document.createElement('button');
    del.className = 'del-btn';
    del.textContent = 'Delete';
    del.addEventListener('click', function(){
      number = number.slice(0, -1);
      display.textContent = number;
    });
    const call = document.createElement('button');
    call.className = 'call-btn';
    call.textContent = 'Call';
    call.addEventListener('click', function(){
      if (number) placeCall(screen, number);
    });
    actions.appendChild(del);
    actions.appendChild(call);
    body.appendChild(display);
    body.appendChild(pad);
    body.appendChild(actions);
   };

   apps.Phone = function (screen){
    showPhoneTab(screen, "Keypad");
   };

   const replies = ['Haha okay!', 'Sounds good', 'Can we talk later?', 'On my way', 'Nice one', 'Send me the details'];
   let redrawChat = null;

   function getChats() {
    const saved = localStorage.getItem('marsians-messages');
    if (saved) return JSON.parse(saved);
    const chats = {};
    chats[contacts[0].name] = [{from: 'them', text: 'Hey, are you free later?'}];
    chats[contacts[1].name] = [{from: 'them', text: 'Call me when yo get a chance'}];
    return chats;
   }

   function saveChats(chats) {
    localStorage.setItem('marsians-messages', JSON.stringify(chats));
   }

   function addMessage(name, from, text) {
    const chats = getChats();
    chats[name] = chats[name] || [];
    chats[name].push({ from: from, text: text});
    saveChats(chats);
   }

   function showConversations(screen){
    screen.textContent = '';
    appTitle.textContent = 'Messages';
    redrawChat = null;
    const chats = getChats();
    contacts.forEach(function (contact){
      const messages = chats[contact.name] || [];
      const last = messages.length ? messages[messages.length - 1].text : 'No messages yet';
      screen.appendChild(makeRow(contact.name, last, function(){
        showChat(screen, contact.name);
      }));
    });
   }

   function showChat(screen, name) {
    screen.textContent = '';
    appTitle.textContent = name;

    const back = document.createElement('button');
    back.className = 'back-btn';
    back.textContent = '\u2039 Messages';
    back.addEventListener('click', function (){
      showConversations(screen);
    });

    const chat = document.createElement('div');
    chat.className = 'chat';
    const form = document.createElement('div');
    form.className = 'chat-form';
    const input = document.createElement('input');
    input.className = 'chat-input';
    input.placeholder = 'Message';
    const sendButton = document.createElement('button');
    sendButton.className  ='send-btn';
    sendButton.textContent = 'Send';
    
    function draw(){
      chat.textContent = '';
      (getChats()[name] || []).forEach(function(message){
        const bubble = document.createElement('div');
        bubble.className = 'bubble ' + message.from;
        bubble.textContent = message.text;
        chat.appendChild(bubble);
      });
      chat.scrollTop = chat.scrollHeight;
    }

    function send() {
      const text = input.value.trim();
      if (!text) return;
      addMessage(name, 'me', text);
      input.value = '';
      draw();
      setTimeout(function (){
        recieveReply(name);
      }, 1500);
    }
    sendButton.addEventListener('click', send);
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') send();
    });

    form.appendChild(input);
    form.appendChild(sendButton);
    screen.appendChild(back);
    screen.appendChild(chat);
    screen.appendChild(form);
    redrawChat = draw;
    draw();
   }

   function recieveReply(name) {
    const text = replies[Math.floor(Math.random()* replies.length)];
    addMessage(name, 'them', text);
    const watching = front.classList.contains('app-open') &&appTitle.textContent === name;
    if (watching && redrawChat) {
      redrawChat();
    } else {
      addNotification('Messages', name + ':' + text);
    }
   }

   apps.Messages = function (screen) {
    showConversations(screen);
   };
    document.querySelectorAll('.icon').forEach(function (icon){
        icon.addEventListener('click', function (){
            openApp(icon.querySelector('span').textContent);
        });
    });

    document.querySelectorAll('.app').forEach(function(app){
        app.addEventListener('click', function(){
            openApp(app.dataset.name);
        });
    });

    const PIN_KEY = 'marsians-pin';

    function getPinInfo() {
      try{
        return JSON.parse(localStorage.getItem(PIN_KEY));
      } catch (e) {
        return null;
      }
    }

    function hashPin(pin, salt) {
      const bytes = new TextEncoder().encode(salt + pin);
      return crypto.subtle.digest('SHA-256', bytes).then(function (buf){
        return Array.from(new Uint8Array(buf)).map(function (b) {
          return b.toString(16).padStart(2, '0');
        }).join('');
      });
    }

    function setPin(pin) {
      const salt = crypto.randomUUID();
      return hashPin(pin, salt).then(function (hash){
        localStorage.setItem(PIN_KEY, JSON.stringify({ hash: hash, salt: salt, length: pin.length}));
      });
    }

    function removePin(){
      localStorage.removeItem(PIN_KEY);
    }

    function checkPin(pin){
      const info = getPinInfo();
      return hashPin(pin, info.salt).then(function(hash){
        return hash === info.hash;
      });
    }
    function showPinScreen(){
      const screen = document.createElement('div');
      screen.className = 'pin-screen';
      const dots = document.createElement('div');
      dots.className = 'pin-dots';
      const pad = document.createElement('div');
      pad.className = 'keypad';

      let typed = '';

      ['1','2','3','4','5','6','7','8','9', 'Cancel', '0', '⌫'].forEach(function (number){
        const key = document.createElement('button');
        key.className = 'key';
        key.textContent = number;
        key.addEventListener('click', function(){
          if (number === 'Cancel') { screen.remove(); return; }
          if (number === '⌫') {
            typed = typed.slice(0, -1);
            dots.textContent = '●'.repeat(typed.length);
            return;
          }

          if (localStorage.getItem('marsians-glow') !== 'off') {
            const hue = Math.random() * 360;
            key.style.background = 'linear-gradient(135deg, hsl(' + hue + ', 70%, 85%), hsl(' + (hue + 40) + ', 70%, 72%))';
            key.style.color = '#1f1c1a';

            setTimeout(function () {
              key.style.background = '';
              key.style.color = '';
            }, 300);
          }
          typed = typed + number;
          dots.textContent = '●'.repeat(typed.length);
          if(typed.length === 4) {
            checkPin(typed).then(function (correct) {
              if (correct) {
                front.classList.remove('locked');
                screen.remove();
                if (screen.dataset.next) openApp(screen.dataset.next);
              } else {
                typed = '';
                dots.textContent = 'Wrong PIN';
              }
            });
          }
        });
        pad.appendChild(key);
      });

      dots.textContent = '○○○○'
      screen.append(dots, pad);
      front.appendChild(screen);
    }
    function tryUnlock() {
      if(!front.classList.contains('locked')) return;
      if(!getPinInfo()) {
        front.classList.remove('locked');
        return;
      }
      if (!front.querySelector('.pin-screen')) {
        showPinScreen();
      }
    }


    document.querySelector('.lock-btn.left').addEventListener('click', function () {
      document.querySelector('.toggle.torch').click();
      this.classList.toggle('on');
    });

    document.querySelector('.lock-btn.right').addEventListener('click', function (){
      tryUnlock();
      const keypad = front.querySelector('.pin-screen');
      if (keypad) keypad.dataset.next = 'Camera';
      else if (!front.classList.contains('locked')) openApp('Camera')
    });

    let swipeY = null;
    front.addEventListener('pointerdown', function (e) {
      swipeY = e.target.closest('.panel, .pin-screen, .lock-btn, .status-bar') ? null : e.clientY;
    });

    front.addEventListener('pointerup', function (e){
      if (swipeY !== null && swipeY - e.clientY > 60) tryUnlock();
      swipeY = null;
    });
    