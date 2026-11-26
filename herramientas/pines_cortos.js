// ------------------------------------------------------------------ pines y prueba de cortos
// (este bloque lo inserta vista_3d.js en la pagina 3D, antes del bucle de render)
const NETNAME = { L_IN: "fase de la red (antes del fusible)", FASE: "fase (después del fusible)", NEUTRO: "neutro",
  "5V": "5 V (pin 5V del ESP32)", "3V3": "3.3 V del ESP32", GND: "tierra", V_SENSE: "señal de voltaje (ZMPT101B → GPIO34)",
  I_RAW: "salida del ACS712 (antes del divisor)", I_SENSE: "señal de corriente (divisor → GPIO35)", SDA: "I2C datos (GPIO21)", SCL: "I2C reloj (GPIO22)",
  BTN: "botón (GPIO13)", RELE1: "relé 1 (GPIO16)", RELE2: "relé 2 (GPIO17)", RELE3: "relé 3 (GPIO18)", RELE4: "relé 4 (GPIO19)",
  LED1: "GPIO25 → R3", LED2: "GPIO26 → R4", LED3: "GPIO27 → R5", LED4: "GPIO14 → R6",
  LED1_A: "R3 → LED D1", LED2_A: "R4 → LED D2", LED3_A: "R5 → LED D3", LED4_A: "R6 → LED D4" };
const NETS = [...new Set(D.pads.map((p) => p.n).filter(Boolean))].sort((a, b) => (HV.has(b) - HV.has(a)) || a.localeCompare(b));
const sel = document.getElementById("netSel");
for (const n of NETS) { const o = document.createElement("option"); o.value = n; o.textContent = (HV.has(n) ? "120V · " : "") + n + " · " + (NETNAME[n] || ""); sel.appendChild(o); }
sel.onchange = () => (sel.value ? selectNet(sel.value) : clearMarks());
const padTxt = (p) => p.e + " " + p.pin;
const netBtn = (n) => n ? '<button class="netbtn ' + (HV.has(n) ? "hv" : "") + '" data-net="' + n + '">' + n + "</button>" : '<span style="color:var(--muted)">libre</span>';
function pinTable(ref) {
  const ps = D.pads.filter((p) => p.e === ref).sort((a, b) => (isNaN(a.p) || isNaN(b.p)) ? a.p.localeCompare(b.p) : a.p - b.p);
  if (!ps.length) return "";
  let h = '<h3>Pines y a dónde van</h3><table class="ptab"><thead><tr><th>Pin</th><th>Red</th><th>Va a</th></tr></thead><tbody>';
  for (const p of ps) {
    const otros = p.n ? D.pads.filter((q) => q.n === p.n && q.e !== ref && !q.e.startsWith("JP")).map(padTxt) : [];
    h += "<tr><td>" + p.p + " · " + p.pin + "</td><td>" + netBtn(p.n) + "</td><td>" + otros.slice(0, 5).join(", ") + (otros.length > 5 ? " y " + (otros.length - 5) + " más" : "") + "</td></tr>";
  }
  return h + '</tbody></table><p class="note">Toca el nombre de una red para ver cómo probarla.</p>';
}
const marks = new THREE.Group(); scene.add(marks);
function spriteText(text, color) {
  const cv = document.createElement("canvas"), c = cv.getContext("2d"); c.font = "600 30px IBM Plex Mono, monospace";
  const w = Math.ceil(c.measureText(text).width) + 20; cv.width = w; cv.height = 44;
  c.fillStyle = "rgba(12,18,16,0.88)"; c.fillRect(0, 0, w, 44); c.fillStyle = color; c.font = "600 30px IBM Plex Mono, monospace"; c.textBaseline = "middle"; c.fillText(text, 10, 23);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false })); s.scale.set(w / 14, 44 / 14, 1); s.renderOrder = 20; return s;
}
function markPad(p, color, text) {
  for (const y of [0.12, -T - 0.12]) {
    const r = new THREE.Mesh(new THREE.RingGeometry(p.D / 2 + 0.2, p.D / 2 + 0.9, 24), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthTest: false }));
    r.rotation.x = -Math.PI / 2; r.position.copy(W(p.x, p.y, y)); r.renderOrder = 15; marks.add(r); }
  if (text) { const s = spriteText(text, "#" + color.toString(16).padStart(6, "0")); s.position.copy(W(p.x, p.y, modsOn ? 21 : 4)); marks.add(s); }
}
const HL = new THREE.MeshBasicMaterial({ color: 0x19d3ff });
function clearMarks() { marks.clear(); trackMeshes.forEach((m) => { if (m.userData.m0) { m.material = m.userData.m0; delete m.userData.m0; } }); sel.value = ""; }
function selectNet(n, desde) {
  if (selected) groups[selected]?.traverse((m) => { if (m.isMesh && m.userData.em0 !== undefined) m.material.emissive.setHex(m.userData.em0); });
  selected = null; clearMarks(); sel.value = n;
  trackMeshes.forEach((m) => { if (m.userData.net === n) { m.userData.m0 = m.material; m.material = HL; } });
  const ps = D.pads.filter((p) => p.n === n && !p.e.startsWith("JP")), jps = D.pads.filter((p) => p.n === n && p.e.startsWith("JP"));
  const A0 = desde && !desde.e.startsWith("JP") ? desde : ps.find((p) => /^U1|^J/.test(p.e)) || ps[0];
  ps.forEach((p) => markPad(p, p === A0 ? 0xffd23f : 0x19d3ff, padTxt(p)));
  jps.forEach((p) => markPad(p, 0xe6c229, ""));
  const vecinos = D.near.filter((v) => v.a === n || v.b === n).map((v) => Object.assign({}, v, { m: v.a === n ? v.b : v.a }));
  const vistos = new Set(vecinos.map((v) => v.m));
  const rieles = HV.has(n) ? ["L_IN", "FASE", "NEUTRO", "GND", "5V"] : ["GND", "5V", "3V3"];
  for (const extra of rieles) if (extra !== n && !vistos.has(extra) && !(n === "L_IN" && extra === "FASE") && !(n === "FASE" && extra === "L_IN")) vecinos.push({ m: extra, g: null });
  for (const v of vecinos) if (v.g !== null) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3b3b, depthTest: false }));
    dot.position.copy(W(v.x, v.y, -T - 0.4)); dot.renderOrder = 16; marks.add(dot);
    const s = spriteText(v.m + " " + v.g + " mm", "#ff8a8a"); s.position.copy(W(v.x, v.y, -T - 4)); s.scale.multiplyScalar(0.75); marks.add(s); }
  const probe = (m) => { const q = D.pads.filter((p) => p.n === m && !p.e.startsWith("JP")); return q.find((p) => /^U1|^J/.test(p.e)) || q[0]; };
  const otros = ps.filter((p) => p !== A0);
  let h = "<p>" + (NETNAME[n] || "") + " · " + ps.length + " pads" + (jps.length ? " + " + jps.length / 2 + " puente" + (jps.length > 2 ? "s" : "") + " JP" : "") + ".</p>" +
    '<p class="note">En la placa: cyan = esta red, amarillo = punta fija, rojo = punto donde otra red pasa cerca (se ve con “Cobre (abajo)”).</p>';
  if (HV.has(n)) h += '<span class="tag hv">120 V · probar con la placa DESENCHUFADA</span>';
  h += '<h3>1 · Continuidad: <span class="beep">debe pitar</span></h3><ol class="steps"><li>Multímetro en continuidad (el del pitido), placa sin alimentar.</li><li>Punta fija en <b>' + padTxt(A0) + "</b>.</li>" +
    (otros.length ? otros.map((p) => "<li>Otra punta en <b>" + padTxt(p) + "</b></li>").join("") : "<li>Esta red tiene un solo pad.</li>") +
    (jps.length ? "<li>Si alguna no pita, revisa primero los puentes JP de esta red (en amarillo).</li>" : "") + "</ol>";
  h += '<h3>2 · Cortos: <span class="nobeep">NO debe pitar</span></h3><ol class="steps"><li>Punta fija en <b>' + padTxt(A0) + "</b>, la otra en:</li>" +
    vecinos.sort((a, b) => (a.g ?? 99) - (b.g ?? 99)).map((v) => { const q = probe(v.m); if (!q) return "";
      return "<li><b>" + padTxt(q) + "</b> " + netBtn(v.m) + (v.g !== null ? " · pasa a <b>" + v.g + " mm</b>; si pita, busca estaño o cobre de más en el punto rojo" : " · riel de alimentación") + "</li>"; }).join("") + "</ol>";
  document.getElementById("iName").textContent = "Red " + n;
  document.getElementById("iVal").textContent = HV.has(n) ? "120 V" : "baja tensión";
  document.getElementById("iBody").innerHTML = h;
}
document.getElementById("info").addEventListener("click", (ev) => { const b = ev.target.closest("[data-net]"); if (b) selectNet(b.dataset.net); });
