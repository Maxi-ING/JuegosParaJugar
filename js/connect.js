'use strict';
// The invitation transports the complete SDP including ICE candidates.
// Only the host runs the simulation. A guest sends controls, never scores.
let connection = null,
  channel = null,
  timeout;
function disconnect() {
  clearTimeout(timeout);
  const pc = connection;
  connection = null;
  if (channel) {
    channel.onclose = null;
    channel.onmessage = null;
    channel.close();
    channel = null;
  }
  pc?.close();
}
function sendPeer(data) {
  if (channel?.readyState === 'open' && (!data.snapshot || channel.bufferedAmount < 32000))
    channel.send(JSON.stringify(data));
}
function connectMenu(id, warning = '') {
  disconnect();
  modal(
    'Dos en distintas PC',
    `<h3>${games[id].name}</h3><p>Abre este mismo juego en los dos navegadores. Una persona crea la sala y la otra se une con el código.</p>
  <p>Comparte los códigos solo en privado con alguien de confianza. Incluyen datos de red. Si la conexión falla, prueba desde la misma red wifi.</p>
  <p class="notice"></p>
  <button class="primary" id="host">Crear sala</button>
  <button class="mode" id="join">Unirme con un código</button>
  <button class="link" id="back">Volver al juego</button>`,
  );
  $('.notice').textContent = warning;
  $('#back').onclick = () => choose(id);
  $('#host').onclick = () => setupPeer(id, true);
  $('#join').onclick = () => setupPeer(id, false);
}
function peerFailure(id, message) {
  cancelAnimationFrame(frame);
  state = null;
  mode = '';
  if (document.fullscreenElement === panel) document.exitFullscreen().catch(() => {});
  connectMenu(id, message);
}
async function localCode(pc, id, offer) {
  await pc.setLocalDescription(offer ? await pc.createOffer() : await pc.createAnswer());
  if (pc.iceGatheringState !== 'complete')
    await new Promise((resolve) => {
      const stop = setTimeout(resolve, 5500);
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') {
          clearTimeout(stop);
          resolve();
        }
      };
    });
  if (!pc.localDescription.sdp.includes('a=candidate:')) throw Error('no-route');
  return btoa(
    JSON.stringify({ game: id, type: pc.localDescription.type, sdp: pc.localDescription.sdp }),
  );
}
function readCode(id, type) {
  const data = JSON.parse(atob($('#incoming').value.trim()));
  if (data.game !== id || data.type !== type || typeof data.sdp !== 'string') throw Error('code');
  return { type, sdp: data.sdp };
}
async function setupPeer(id, host) {
  disconnect();
  if (!window.RTCPeerConnection) return connectMenu(id, 'Este navegador no admite WebRTC.');
  const pc = (connection = new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
  }));
  modal(
    host ? 'Crear sala' : 'Unirme a una sala',
    `
    <p id="status" role="status">${host ? 'Generando invitación…' : 'Pega la invitación del anfitrión.'}</p>
    <div id="out" hidden><textarea aria-label="Tu código" id="outgoing" readonly></textarea>
    <button class="link" id="copy">Copiar código</button></div>
    <div id="in" ${host ? 'hidden' : ''}><textarea aria-label="Código recibido" id="incoming" maxlength="24000" placeholder="${host ? 'Pega aquí la respuesta' : 'Pega aquí la invitación'}"></textarea>
    <button class="primary" id="accept">${host ? 'Conectar' : 'Generar respuesta'}</button></div>
    <button class="link" id="cancel">Cancelar</button>`,
  );
  const status = $('#status'),
    accept = $('#accept');
  $('#cancel').onclick = () => connectMenu(id);
  $('#copy').onclick = async (e) => {
    const button = e.currentTarget,
      code = $('#outgoing');
    code.select();
    try {
      await navigator.clipboard.writeText(code.value);
      button.textContent = '¡Copiado!';
    } catch {
      button.textContent = 'Usa Ctrl + C para copiar';
    }
  };
  const fail = () => {
    if (pc === connection)
      peerFailure(
        id,
        'Se perdió la conexión o la red no permite conectar directamente. Puedes volver a intentarlo.',
      );
  };
  function codeError(err) {
    if (pc !== connection) return;
    if (err.message === 'no-route')
      peerFailure(
        id,
        'El navegador no encontró una ruta de red. Revisa tu conexión y la disponibilidad de WebRTC o juega en el mismo dispositivo.',
      );
    else fail();
  }
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed') fail();
  };
  function link(ch) {
    if (pc !== connection || channel || ch.label !== 'pixel-' + id) {
      ch.close();
      return;
    }
    channel = ch;
    ch.onclose = fail;
    ch.onopen = () => {
      if (pc !== connection || state) return;
      clearTimeout(timeout);
      start(id, host ? 'host' : 'guest');
    };
    if (ch.readyState === 'open') ch.onopen();
    ch.onmessage = (e) => {
      if (pc !== connection || !state || typeof e.data !== 'string' || e.data.length > 64000) return;
      try {
        const data = JSON.parse(e.data);
        if (host) {
          if (
            typeof data.key === 'string' &&
            'lrudx'.split('').includes(data.key) &&
            typeof data.on === 'boolean'
          )
            input(1, data.key, data.on);
          if (
            Array.isArray(data.point) &&
            data.point.length === 2 &&
            data.point.every(Number.isFinite) &&
            clicks.length < 6
          )
            clicks.push([...data.point, 1]);
          if (data.release) held[1] = {};
        } else if (Number.isFinite(data.tone)) {
          note(clamp(data.tone, 80, 1500));
        } else if (
          data.snapshot &&
          typeof data.snapshot.t === 'number' &&
          Array.isArray(data.snapshot.fx)
        ) {
          const changed = state.end !== data.snapshot.end || paused !== data.paused;
          state = data.snapshot;
          paused = data.paused;
          if (changed) paintOverlay();
        }
      } catch {
        fail();
      }
    };
  }
  async function generate() {
    const code = await localCode(pc, id, host);
    if (pc !== connection || state) return;
    if (!host) timeout = setTimeout(fail, 180000);
    $('#outgoing').value = code;
    $('#out').hidden = false;
    $('#in').hidden = !host;
    status.textContent = host
      ? 'Envía esta invitación a J2. Pega abajo el código que te devuelva.'
      : 'Envía esta respuesta a J1. La partida empezará cuando la pegue.';
  }
  if (host) {
    link(pc.createDataChannel('pixel-' + id));
    try {
      await generate();
    } catch (err) {
      codeError(err);
    }
  } else pc.ondatachannel = (e) => link(e.channel);
  accept.onclick = async () => {
    unlock();
    accept.disabled = true;
    try {
      await pc.setRemoteDescription(readCode(id, host ? 'answer' : 'offer'));
    } catch {
      status.textContent =
        'Código inválido. Comprueba que esté completo y corresponda al mismo juego y sala.';
      accept.disabled = false;
      return;
    }
    if (pc !== connection) return;
    status.textContent = host ? 'Conectando…' : 'Generando respuesta…';
    if (host) {
      if (!state) timeout = setTimeout(fail, 25000);
    } else
      try {
        await generate();
      } catch (err) {
        codeError(err);
      }
  };
}
