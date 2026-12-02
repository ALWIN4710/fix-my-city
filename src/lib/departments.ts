import type { Department } from '../types/domain';

export const DEFAULT_DEPARTMENTS: Department[] = [
  {
    id: 'dept-roads',
    code: 'ROADS',
    name: 'Roads & Highways Engineering',
    nameTa: 'சாலைகள் மற்றும் நெடுஞ்சாலைத் துறை',
    contactEmail: 'roads@coimbatore.gov.in',
  },
  {
    id: 'dept-waste',
    code: 'WASTE',
    name: 'Solid Waste Management',
    nameTa: 'திடக்கழிவு மேலாண்மைத் துறை',
    contactEmail: 'waste@coimbatore.gov.in',
  },
  {
    id: 'dept-water',
    code: 'WATER',
    name: 'Water Supply & Drainage (TWAD / CCMC)',
    nameTa: 'குடிநீர் மற்றும் வடிகால் வாரியம்',
    contactEmail: 'water@coimbatore.gov.in',
  },
  {
    id: 'dept-lights',
    code: 'LIGHTS',
    name: 'Electrical & Street Lighting',
    nameTa: 'மின்சாரம் மற்றும் தெருவிளக்குத் துறை',
    contactEmail: 'lights@coimbatore.gov.in',
  },
  {
    id: 'dept-safety',
    code: 'SAFETY',
    name: 'Town Planning & Public Safety',
    nameTa: 'நகரமைப்பு மற்றும் பொதுப் பாதுகாப்பு',
    contactEmail: 'safety@coimbatore.gov.in',
  },
];
