const phone = document.querySelector('.phone');
    const front = document.querySelector('.front');

    document.querySelector('.flip-btn').addEventListener('click', function () {
      phone.classList.toggle('flipped');
    });
    
    let lastTap = 0;
    front.addEventListener('pointerup', function (e){
      if(e.target.closest('.panel')) return;
        const now = Date.now();
        if (now - lastTap < 350){
            front.classList.remove('locked');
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
      document.querySelector('.time').textContent = time;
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
      front.classList.toggle('locked');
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

    function addFiles(fileList) {
      Array.from(fileList).forEach(function (file){
        if (!file.name.toLowerCase().endsWith('.mp3')) {
          showBanner('Music', file.name + 'is not an .mp3');
          return;
        }
        tracks.push({
          title: file.name.replace(/\.mp3$/i, ''),
          size: file.size,
          url: URL.createObjectURL(file)
        });
      });
    }

    function playTrack(index) {
      currentTrack = index;
      player.src = tracks[index].url;
      player.play().catch(function(){
        showBanner('Music', 'Could not play this file');
      });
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
        addFiles(picker.files);
        render();
      });

      function render() {
        screen.textContent = '';

        const zone = document.createElement('div');
        zone.className = 'drop-zone';
        zone.textContent = tracks.length === 0
        ? '📁 Drop .mp3 files here or tap to import'
        : '+ Add more songs';

        zone.addEventListener('click', function (){ picker.click(); });
        zone.addEventListener('dragover', function (e) { e.preventDefault(); zone.classList.add('over'); });
        zone.addEventListener('dragleave', function() { zone.classList.remove('over'); });
        zone.addEventListener('drop', function (e){
          e.preventDefault();
          zone.classList.remove('over');
          addFiles(e.dataTransfer.files);
          render();
        });
        screen.appendChild(zone);

        const used = document.createElement('div');
        used.className = 'storage-note';
        used.textContent = (totalSize() / 1048576).toFixed(1) + '/100 MB used';

        tracks.forEach(function (track, index){
          const row = document.createElement('div');
          row.className = 'track';
          row.textContent = track.title;
          row.addEventListener('click', function(){ playTrack(index); });
          screen.appendChild(row);
        });
      }

      render();
    };

    const wallpapers = {
      Charcoal: '#1f1c1a',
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