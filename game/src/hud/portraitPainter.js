// Radio portraits painted in code: a weathered face against a storm sky — a sou'wester and
// oilskins for the keeper and the coxswain, a headset for the tower — so every voice has a face.

export function paintPortrait(g, x, y, s, who) {
  g.save();
  g.translate(x, y);
  g.beginPath();
  g.roundRect(0, 0, s, s, 6);
  g.clip();
  const bg = g.createLinearGradient(0, 0, 0, s);
  bg.addColorStop(0, '#2a3a4c');
  bg.addColorStop(0.7, '#5a5a62');
  bg.addColorStop(1, '#c98250');
  g.fillStyle = bg;
  g.fillRect(0, 0, s, s);
  // rain
  g.strokeStyle = 'rgba(220,230,240,0.25)';
  g.lineWidth = 1;
  for (let k = 0; k < 9; k++) {
    const rx = ((k * 37) % 100) / 100 * s;
    g.beginPath();
    g.moveTo(rx, (k * 13) % s);
    g.lineTo(rx - s * 0.05, ((k * 13) % s) + s * 0.18);
    g.stroke();
  }
  // shoulders in oilskins or jacket
  g.fillStyle = who.coat;
  g.beginPath();
  g.ellipse(s / 2, s * 1.04, s * 0.5, s * 0.32, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.18)';
  g.fillRect(s * 0.47, s * 0.78, s * 0.06, s * 0.22);
  // neck and face
  g.fillStyle = who.skin;
  g.fillRect(s * 0.42, s * 0.6, s * 0.16, s * 0.16);
  g.beginPath();
  g.ellipse(s / 2, s * 0.5, s * 0.2, s * 0.24, 0, 0, Math.PI * 2);
  g.fill();
  // hair at the temples
  g.fillStyle = who.hair;
  g.fillRect(s * 0.3, s * 0.4, s * 0.05, s * 0.14);
  g.fillRect(s * 0.65, s * 0.4, s * 0.05, s * 0.14);
  if (who.hatKind === 'souwester') {
    g.fillStyle = who.hat;
    g.beginPath();
    g.ellipse(s / 2, s * 0.36, s * 0.23, s * 0.17, 0, Math.PI, 0);
    g.fill();
    g.beginPath();
    g.ellipse(s / 2, s * 0.37, s * 0.36, s * 0.07, 0.08, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillStyle = who.hair;
    g.beginPath();
    g.ellipse(s / 2, s * 0.36, s * 0.21, s * 0.14, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = '#22262a';
    g.lineWidth = s * 0.04;
    g.strokeStyle = '#22262a';
    g.beginPath();
    g.arc(s / 2, s * 0.46, s * 0.24, Math.PI * 1.05, Math.PI * 1.95);
    g.stroke();
    g.beginPath();
    g.ellipse(s * 0.27, s * 0.52, s * 0.05, s * 0.08, 0, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = s * 0.03;
    g.beginPath();
    g.moveTo(s * 0.28, s * 0.58);
    g.quadraticCurveTo(s * 0.32, s * 0.7, s * 0.46, s * 0.68);
    g.stroke();
  }
  // eyes, brows, mouth
  g.fillStyle = '#1b1414';
  g.fillRect(s * 0.39, s * 0.5, s * 0.05, s * 0.035);
  g.fillRect(s * 0.56, s * 0.5, s * 0.05, s * 0.035);
  g.fillStyle = who.hair;
  g.fillRect(s * 0.37, s * 0.465, s * 0.09, s * 0.018);
  g.fillRect(s * 0.54, s * 0.465, s * 0.09, s * 0.018);
  g.fillStyle = '#7a3a30';
  g.fillRect(s * 0.44, s * 0.63, s * 0.12, s * 0.025);
  g.restore();
}
