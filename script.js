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

    const list = document.querySelector('.notif-list');
    ['Message: Hello?', 'Fitness: You have reached 1000 step goals!', 'System: Battery Fully charged'].forEach(function (text){
      const card = document.createElement('div');
      card.className = 'notif';
      card.textContent = text;
      list.appendChild(card);
    });
    document.querySelector('.clear-btn').addEventListener('click', function(){
      list.textContent = 'No notifications';
    });

    document.querySelectorAll('.toggle').forEach(function (button){
      button.addEventListener('click', function(){
        const isOn = button.classList.toggle('on');
        if(button.classList.contains('torch')) {
          document.querySelector('.flash').classList.toggle('on', isOn);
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
      time: new Date().toLocaleTimeString('en-GB', {hour: '2 digit', minute: '2 digit'})
    });
    localStorage.setItem('recents', JSON.stringify(recents.slice(0, 6)));
   }

   function nameFor(number) {
    const match = contacts.find(function (contact){
      return
    })
   }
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