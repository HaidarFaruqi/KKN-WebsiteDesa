import schedule from '../../../data/jadwal.json';

export function GET() {
  return Response.json(schedule);
}
