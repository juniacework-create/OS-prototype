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
    document.querySelectorAll('.icon').forEach(function (icon) {
      icon.addEventListener('click', function () {
        appTitle.textContent = icon.querySelector('span').textContent;
        front.classList.add('app-open');
      });
    });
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

    document.querySelectorAll('.icon').forEach(function(icon){
        icon.addEventListener('click', function(){
            const isNotes = icon.querySelector('span').textContent === 'Notes';
            notesInput.style.display = isNotes ? 'block' : 'none';
            appBody.style.display = isNotes ? 'none' : 'block';
        });
    });

    document.querySelector('.power').addEventListener('click', function(){
      front.classList.remove('app-open');
      front.classList.toggle('locked');
    });

    document.querySelectorAll('.app').forEach(function(app){
      app.addEventListener('click', function(){
        appTitle.textContent = app.dataset.name;
        notesInput.style.display = 'none';
        appBody.style.display = 'block';
        front.classList.add('app-open');
      });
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
    statusBar.addEventListener('pointerup', function(e){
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