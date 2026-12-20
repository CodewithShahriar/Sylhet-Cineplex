export type Seat = { id: string; row: number; col: number; type: 'Standard' | 'Recliner'; taken: boolean };
export const rows = 'ABCDEFGHI'.split('');
const takenIds = new Set(['A2','A7','A8','A13','B1','B5','B6','B11','C3','C4','C10','C14','D2','D9','D10','E1','E6','E7','E12','F3','F11','G4','G5','G13','H2','H8','H9','I1','I7','I14']);
export const seats: Seat[] = rows.flatMap((row, r) => Array.from({ length: 14 }, (_, c) => ({ id: `${row}${c+1}`, row:r, col:c, type: (r >= 5 && c >= 4 && c <= 9) || (r === 4 && c >= 5 && c <= 8) ? 'Recliner' as const : 'Standard' as const, taken:takenIds.has(`${row}${c+1}`) })));
export const price = (seat: Seat) => seat.type === 'Recliner' ? 750 : 450;
// World layout: row A is closest to the screen; row I is at the rear.
export const SCREEN_Z = -18;
export function viewFor(seat: Seat) {
  const anchors = [{ row:0, distance:8.2, fov:84 },{ row:1, distance:9.7, fov:78 },{ row:5, distance:15.7, fov:56 },{ row:8, distance:20.2, fov:44 }];
  let distance=anchors[0].distance, fov=anchors[0].fov;
  if(seat.row>anchors[0].row){
    const upper=anchors.findIndex((point,index)=>index>0&&point.row>=seat.row);
    if(upper<0){distance=anchors.at(-1)!.distance;fov=anchors.at(-1)!.fov;}
    else {const a=anchors[upper-1],b=anchors[upper],t=Math.max(0,Math.min(1,(seat.row-a.row)/(b.row-a.row)));distance=a.distance+(b.distance-a.distance)*t;fov=a.fov+(b.fov-a.fov)*t;}
  }
  const category = seat.id==='B4'?'Too Close':seat.id==='F8'?'Sweet Spot':seat.id==='I12'?'Full Picture':distance<11?'Too Close':distance<16.5?'Sweet Spot':'Full Picture';
  return { distance, fov, category };
}
export function seatPosition(seat: Seat) {
  const view = viewFor(seat);
  // Eye height adds 2.55 m to the distance from seat to screen centre.
  const forward = Math.sqrt(Math.max(1, view.distance * view.distance - 2.55 * 2.55));
  const eyeZ = SCREEN_Z + forward;
  const seatY = seat.row * 0.35;
  const aisle = seat.col < 7 ? -0.65 : 0.65;
  return { x:(seat.col-6.5)*1.12+aisle, y:seatY+1.22, z:eyeZ, seatY, seatZ:eyeZ+0.05 };
}
