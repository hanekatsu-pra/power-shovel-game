import {
  CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, type Object3D,
} from 'three';

export function addFloorAxes(parent: Object3D) {
  if (new URLSearchParams(window.location.search).get('floorAxes') === '0') return;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const context = canvas.getContext('2d');
  if (!context) return;

  const center = canvas.width / 2;
  const units = canvas.width / 16;
  const axes = [
    { name: 'X', color: '#aa2424', x: 1, y: 0 },
    { name: 'Y', color: '#1553a3', x: 0, y: 1 },
  ];

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineJoin = 'round';

  const label = (value: string, x: number, y: number, color: string) => {
    context.lineWidth = 5;
    context.strokeStyle = '#fff';
    context.strokeText(value, x, y);
    context.fillStyle = color;
    context.fillText(value, x, y);
  };

  for (const axis of axes) {
    context.strokeStyle = axis.color;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(center - axis.x * 7.45 * units, center - axis.y * 7.45 * units);
    context.lineTo(center + axis.x * 7.45 * units, center + axis.y * 7.45 * units);
    for (let meter = -7; meter <= 7; meter++) {
      const x = center + axis.x * meter * units;
      const y = center + axis.y * meter * units;
      context.moveTo(x - axis.y * 8, y - axis.x * 8);
      context.lineTo(x + axis.y * 8, y + axis.x * 8);
    }
    context.stroke();

    for (const sign of [-1, 1]) {
      const x = center + axis.x * 7.45 * units * sign;
      const y = center + axis.y * 7.45 * units * sign;
      context.fillStyle = axis.color;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x - axis.x * sign * 17 + axis.y * 9, y - axis.y * sign * 17 + axis.x * 9);
      context.lineTo(x - axis.x * sign * 17 - axis.y * 9, y - axis.y * sign * 17 - axis.x * 9);
      context.fill();
      context.font = 'bold 28px sans-serif';
      label((sign < 0 ? '−' : '+') + axis.name, x + axis.y * 30, y - axis.x * 30, axis.color);
    }

    context.font = 'bold 16px sans-serif';
    for (let meter = -7; meter <= 7; meter++) {
      if (meter === 0) continue;
      const coordinate = axis.name + ' ' + (meter > 0 ? '+' : '−') + Math.abs(meter);
      label(coordinate, center + axis.x * meter * units + axis.y * 23,
        center + axis.y * meter * units - axis.x * 18, axis.color);
    }
  }
  label('0', center - 15, center + 16, '#222');

  const overlay = new Mesh(new PlaneGeometry(16, 16), new MeshBasicMaterial({
    map: new CanvasTexture(canvas), transparent: true, depthWrite: false,
  }));
  overlay.name = 'V2 floor coordinate axes';
  overlay.rotation.x = -Math.PI / 2;
  overlay.position.y = 0.025;
  overlay.raycast = () => {};
  parent.add(overlay);
}