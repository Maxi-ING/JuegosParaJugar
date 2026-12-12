// Señalización manual. Solo intercambiamos los datos de sesión entre ambos jugadores.
export function session(id, host, ready, message, lost) {
  const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] })
  let channel,
    closed = false,
    timer
  const close = () => {
    if (closed) return
    closed = true
    clearTimeout(timer)
    channel?.close()
    pc.close()
  }
  function fail() {
    if (!closed) {
      close()
      lost()
    }
  }
  function hook(dc) {
    channel = dc
    dc.onopen = () => {
      if (!closed) {
        clearTimeout(timer)
        ready()
      }
    }
    dc.onclose = fail
    dc.onmessage = (e) => {
      if (closed || typeof e.data !== 'string' || e.data.length > 60000) return
      try {
        message(JSON.parse(e.data))
      } catch {
        fail()
      }
    }
  }
  if (host) hook(pc.createDataChannel('pixel'))
  else pc.ondatachannel = (e) => hook(e.channel)
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed') fail()
  }
  async function read(code, type) {
    const raw = code.replace(/\s/g, '')
    if (raw.length > 32000) throw Error()
    const obj = JSON.parse(atob(raw))
    if (obj.id !== id || obj.type !== type || typeof obj.sdp !== 'string') throw Error()
    await pc.setRemoteDescription({ type, sdp: obj.sdp })
  }
  async function generate(code) {
    if (!host) await read(code, 'offer')
    const done = new Promise((resolve) => {
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') resolve()
      }
      setTimeout(resolve, 5500)
    })
    await pc.setLocalDescription(host ? await pc.createOffer() : await pc.createAnswer())
    await done
    if (closed) return ''
    const { sdp, type } = pc.localDescription
    if (!sdp.includes('a=candidate:')) throw Error('Sin ruta de red')
    return btoa(JSON.stringify({ id, type, sdp }))
  }
  async function join(code) {
    await read(code, 'answer')
    if (channel?.readyState !== 'open') timer = setTimeout(fail, 18000)
  }
  function send(obj, force = false) {
    if (channel?.readyState === 'open' && (force || channel.bufferedAmount < 32768))
      channel.send(JSON.stringify(obj))
  }
  return { generate, join, send, close }
}
