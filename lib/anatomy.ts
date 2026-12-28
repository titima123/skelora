export type BoneSide = 'left' | 'right' | 'midline'

export type RegionId =
  | 'head-neck'
  | 'thorax'
  | 'spine-pelvis'
  | 'upper-limb'
  | 'lower-limb'

export type Division = 'Axial skeleton' | 'Appendicular skeleton'

export type ViewId = 'front' | 'back' | 'left' | 'right'

export interface Fact {
  readonly label: string
  readonly value: string
}

export interface Vec3 {
  readonly x: number
  readonly y: number
  readonly z: number
}

export interface RegionMeta {
  readonly id: RegionId
  readonly label: string
  readonly short: string
}

interface BaseBoneDef {
  readonly baseId: string
  readonly name: string
  readonly latin: string
  readonly aka?: string
  readonly paired: boolean
  readonly region: RegionId
  readonly group: string
  readonly division: Division
  readonly tagline: string
  readonly description: string
  readonly location: string
  readonly function: string
  readonly facts: readonly Fact[]
  readonly searchTerms?: readonly string[]
}

export interface Bone extends Omit<BaseBoneDef, 'paired'> {
  readonly id: string
  readonly side: BoneSide
  readonly sideLabel: string
  readonly fullName: string
  readonly anchor: Vec3
  readonly index: number
}

export interface ViewMeta {
  readonly id: ViewId
  readonly label: string
  readonly technical: string
}

export const REGIONS: readonly RegionMeta[] = [
  { id: 'head-neck', label: 'Head & Neck', short: 'Head' },
  { id: 'thorax', label: 'Thorax', short: 'Thorax' },
  { id: 'spine-pelvis', label: 'Spine & Pelvis', short: 'Spine' },
  { id: 'upper-limb', label: 'Upper Limb', short: 'Upper' },
  { id: 'lower-limb', label: 'Lower Limb', short: 'Lower' },
]

export const REGION_BY_ID: Record<RegionId, RegionMeta> = Object.fromEntries(
  REGIONS.map((region) => [region.id, region]),
) as Record<RegionId, RegionMeta>

export const VIEWS: readonly ViewMeta[] = [
  { id: 'front', label: 'Front', technical: 'Anterior' },
  { id: 'back', label: 'Back', technical: 'Posterior' },
  { id: 'left', label: 'Left', technical: 'Left lateral' },
  { id: 'right', label: 'Right', technical: 'Right lateral' },
]

export const VIEW_BY_ID: Record<ViewId, ViewMeta> = Object.fromEntries(
  VIEWS.map((view) => [view.id, view]),
) as Record<ViewId, ViewMeta>

/** Vertical midpoint of the mesh in model space, used to center the skeleton. */
export const MODEL_CENTER_Y = 0.7829

/** Callout anchor per model node, in raw model coordinates. */
const BONE_ANCHORS: Record<string, Vec3> = {
  hip_bone_r: { x: -0.0738, y: 0.855, z: 0.1003 },
  hip_bone_l: { x: 0.0738, y: 0.855, z: 0.1003 },
  sacrum: { x: 0, y: 0.8549, z: 0.0564 },
  lumbar_vertebrae: { x: 0, y: 0.9882, z: 0.0881 },
  thoracic_vertebrae: { x: 0, y: 1.213, z: 0.073 },
  intervertebral_discs: { x: 0.0001, y: 1.1729, z: 0.0918 },
  ribs_r: { x: -0.0755, y: 1.1895, z: 0.1429 },
  ribs_l: { x: 0.0755, y: 1.1895, z: 0.1429 },
  costal_cartilage_r: { x: -0.0571, y: 1.2112, z: 0.1875 },
  costal_cartilage_l: { x: 0.0571, y: 1.2112, z: 0.1875 },
  sternum: { x: 0, y: 1.2445, z: 0.1902 },
  scapula_r: { x: -0.1118, y: 1.2671, z: 0.0725 },
  scapula_l: { x: 0.1118, y: 1.2671, z: 0.0725 },
  clavicle_r: { x: -0.0773, y: 1.3321, z: 0.1208 },
  clavicle_l: { x: 0.0773, y: 1.3321, z: 0.1208 },
  humerus_r: { x: -0.1904, y: 1.1827, z: 0.0864 },
  humerus_l: { x: 0.1904, y: 1.1827, z: 0.0864 },
  skull: { x: 0, y: 1.55, z: 0.1324 },
  mandible: { x: 0, y: 1.4638, z: 0.1503 },
  cervical_vertebrae: { x: 0, y: 1.4231, z: 0.0716 },
  radius_r: { x: -0.2496, y: 0.9204, z: 0.1087 },
  radius_l: { x: 0.2496, y: 0.9204, z: 0.1087 },
  ulna_r: { x: -0.2221, y: 0.9287, z: 0.1013 },
  ulna_l: { x: 0.2221, y: 0.9287, z: 0.1013 },
  hand_bones_r: { x: -0.2715, y: 0.7323, z: 0.1718 },
  hand_bones_l: { x: 0.2715, y: 0.7323, z: 0.1718 },
  femur_r: { x: -0.0911, y: 0.6012, z: 0.0946 },
  femur_l: { x: 0.0911, y: 0.6012, z: 0.0946 },
  patella_r: { x: -0.0814, y: 0.3813, z: 0.1164 },
  patella_l: { x: 0.0814, y: 0.3813, z: 0.1164 },
  tibia_r: { x: -0.0724, y: 0.184, z: 0.0973 },
  tibia_l: { x: 0.0724, y: 0.184, z: 0.0973 },
  fibula_r: { x: -0.1021, y: 0.1669, z: 0.07 },
  fibula_l: { x: 0.1021, y: 0.1669, z: 0.07 },
  foot_bones_r: { x: -0.1071, y: -0.0338, z: 0.1767 },
  foot_bones_l: { x: 0.1071, y: -0.0338, z: 0.1767 },
  hyoid_bone: { x: 0, y: 1.4316, z: 0.1194 },
}

const BASE_BONES: readonly BaseBoneDef[] = [
  {
    baseId: 'skull',
    name: 'Skull',
    latin: 'Cranium',
    paired: false,
    region: 'head-neck',
    group: 'Cranium',
    division: 'Axial skeleton',
    tagline: 'The vault that holds the mind.',
    description:
      "The skull is the bony framework of the head, assembled from 22 bones that interlock along serrated sutures. Eight form the protective cranium around the brain; fourteen shape the face and cradle the organs of sight, smell, hearing and taste. In adults, most sutures have fused into a single, remarkably resilient structure.",
    location:
      'Superior to the cervical spine, balanced on the first cervical vertebra (the atlas) at the atlanto-occipital joint.',
    function:
      'Shields the brain and special sense organs, anchors the muscles of facial expression and chewing, and forms the entrances to the airway and digestive tract.',
    facts: [
      { label: 'Bones', value: '22 · 8 cranial, 14 facial' },
      { label: 'Key sutures', value: 'Coronal, sagittal, lambdoid, squamous' },
      { label: 'Base joint', value: 'Atlanto-occipital' },
    ],
    searchTerms: ['cranium', 'head', 'brain case', 'skull cap', 'neurocranium', 'viscerocranium'],
  },
  {
    baseId: 'mandible',
    name: 'Lower jaw',
    latin: 'Mandibula',
    aka: 'Jawbone',
    paired: false,
    region: 'head-neck',
    group: 'Viscerocranium',
    division: 'Axial skeleton',
    tagline: 'The only bone of the skull that moves.',
    description:
      'The mandible is the largest and strongest bone of the face. Its horseshoe-shaped body carries the lower teeth, while each vertical ramus rises to a condyle that seats in the temporal bone. It is the only bone of the skull that moves freely, opening, closing and grinding against the upper jaw.',
    location:
      'Lower face, forming the chin and jawline and articulating on each side at the temporomandibular joint (TMJ).',
    function:
      'Drives chewing and biting, shapes speech, and works with the tongue and lips to keep the airway open during sleep.',
    facts: [
      { label: 'Joints', value: 'Temporomandibular (TMJ) ×2' },
      { label: 'Adult teeth', value: '16 in the lower arch' },
      { label: 'Motions', value: 'Open, close, protrude, grind' },
    ],
    searchTerms: ['jaw', 'jawbone', 'chin', 'tmj', 'mastication'],
  },
  {
    baseId: 'hyoid_bone',
    name: 'Hyoid bone',
    latin: 'Os hyoideum',
    paired: false,
    region: 'head-neck',
    group: 'Anterior neck',
    division: 'Axial skeleton',
    tagline: 'The floating anchor of the throat.',
    description:
      "Shaped like a horseshoe and suspended by ligaments and muscles, the hyoid is the only bone in the human body that does not articulate directly with another bone. It hangs at the level of the third cervical vertebra, between the jaw above and the larynx below, moving with every swallow and every spoken word.",
    location:
      'Anterior midline of the neck, at the C3 vertebral level, between the mandible and the thyroid cartilage.',
    function:
      'Anchors the tongue and holds the larynx in position, coordinating the elevation of the throat during swallowing, speech and airway protection.',
    facts: [
      { label: 'Articulations', value: 'None — suspended by ligaments' },
      { label: 'Vertebral level', value: 'C3' },
      { label: 'Key support', value: 'Suprahyoid & infrahyoid muscles' },
    ],
    searchTerms: ['throat', 'tongue bone', 'larynx', 'swallowing', 'hyoid'],
  },
  {
    baseId: 'cervical_vertebrae',
    name: 'Cervical vertebrae',
    latin: 'Vertebrae cervicales',
    paired: false,
    region: 'head-neck',
    group: 'Cervical spine',
    division: 'Axial skeleton',
    tagline: 'Seven small bones, one remarkable range of motion.',
    description:
      'Seven vertebrae, C1 to C7, form the mobile framework of the neck. The first two are specialised: the atlas (C1) cradles the skull, and the axis (C2) provides the pivot on which the head turns. Their small bodies, wide spinal canal and transverse foramina — tunnels for the vertebral arteries — set them apart from the rest of the spine.',
    location:
      'Between the base of the skull and the first thoracic vertebra, curving gently forward in the neck.',
    function:
      'Supports and moves the head, protects the upper spinal cord and vertebral arteries, and provides attachment for the muscles that turn, nod and stabilise the neck.',
    facts: [
      { label: 'Vertebrae', value: '7 · C1–C7' },
      { label: 'Curvature', value: 'Lordotic (forward)' },
      { label: 'Special pair', value: 'Atlas (C1) & axis (C2)' },
    ],
    searchTerms: ['neck', 'c-spine', 'atlas', 'axis', 'c1', 'c2', 'c7', 'vertebrae'],
  },
  {
    baseId: 'thoracic_vertebrae',
    name: 'Thoracic vertebrae',
    latin: 'Vertebrae thoracicae',
    paired: false,
    region: 'thorax',
    group: 'Thoracic spine',
    division: 'Axial skeleton',
    tagline: 'The steady centre of the back.',
    description:
      'Twelve vertebrae, T1 to T12, form the posterior wall of the chest. Each one carries facets for the ribs, linking spine and rib cage into a single protective cage. Long, downward-sloping spinous processes and relatively thin discs trade flexibility for stability, so the thoracic spine bends and rotates only modestly.',
    location:
      'Posterior thorax, from the base of the neck to the first lumbar vertebra, behind the heart, lungs and great vessels.',
    function:
      'Protects the thoracic spinal cord, anchors the rib cage, and provides a stable pillar for posture while permitting controlled rotation and side-bending.',
    facts: [
      { label: 'Vertebrae', value: '12 · T1–T12' },
      { label: 'Rib joints', value: 'Costovertebral & costotransverse' },
      { label: 'Curvature', value: 'Kyphotic (backward)' },
    ],
    searchTerms: ['t-spine', 'mid back', 'dorsal spine', 'thoracic', 'rib joints'],
  },
  {
    baseId: 'ribs',
    name: 'Ribs',
    latin: 'Costae',
    paired: true,
    region: 'thorax',
    group: 'Thoracic cage',
    division: 'Axial skeleton',
    tagline: 'A cage that breathes.',
    description:
      'Twelve pairs of curved, flat bones sweep forward from the spine to enclose the chest. Ribs 1–7 are true ribs, joining the sternum through their own cartilage; ribs 8–10 are false ribs, joining the cartilage just above; ribs 11–12 float freely. Their gentle rise and fall, the bucket-handle and pump-handle motions, powers every breath.',
    location:
      'Lateral and posterior walls of the thorax, curving from the thoracic vertebrae around to the front of the chest.',
    function:
      'Shields the heart, lungs, liver and spleen, expands and recoils the chest during breathing, and gives attachment to the muscles of respiration, back and shoulder girdle.',
    facts: [
      { label: 'Pairs', value: '12' },
      { label: 'Classification', value: '7 true · 3 false · 2 floating' },
      { label: 'Primary role', value: 'Protection & ventilation' },
    ],
    searchTerms: ['rib cage', 'costae', 'thoracic cage', 'true ribs', 'false ribs', 'floating ribs'],
  },
  {
    baseId: 'costal_cartilage',
    name: 'Costal cartilages',
    latin: 'Cartilagines costales',
    paired: true,
    region: 'thorax',
    group: 'Thoracic cage',
    division: 'Axial skeleton',
    tagline: 'Elastic hinges at the front of the chest.',
    description:
      'These bars of hyaline cartilage extend the ribs forward, giving the bony cage its flexibility. The first seven pairs attach directly to the sternum; the eighth to tenth join the cartilage above to form the costal margin. Their elasticity lets the chest wall stretch with each breath and spring back afterwards.',
    location:
      'Anterior ends of the ribs, bridging the gap between bone and sternum on each side of the chest.',
    function:
      'Adds elastic recoil to the chest wall, transmits rib movement to the sternum, and absorbs impact to help protect the organs beneath.',
    facts: [
      { label: 'Tissue', value: 'Hyaline cartilage' },
      { label: 'Connections', value: 'Ribs 1–7 direct · 8–10 via the costal margin' },
      { label: 'Role', value: 'Chest wall elasticity' },
    ],
    searchTerms: ['costal margin', 'rib cartilage', 'chest cartilage', 'hyaline'],
  },
  {
    baseId: 'sternum',
    name: 'Sternum',
    latin: 'Sternum',
    aka: 'Breastbone',
    paired: false,
    region: 'thorax',
    group: 'Thoracic cage',
    division: 'Axial skeleton',
    tagline: 'The shield at the centre of the chest.',
    description:
      'The sternum is a flat, dagger-shaped bone in the front of the chest with three parts: the manubrium above, the body in the middle and the small xiphoid process below. The sternal angle, where manubrium meets body, is a key surface landmark at the level of the second ribs and the T4–T5 disc.',
    location:
      'Anterior midline of the thorax, overlying the heart and great vessels and closing the front of the rib cage.',
    function:
      'Protects the heart and great vessels, joins the ribs and clavicles into a stable cage, and serves as an anchor for chest muscles and, in adults, a reservoir of red marrow.',
    facts: [
      { label: 'Parts', value: 'Manubrium · body · xiphoid' },
      { label: 'Landmark', value: 'Sternal angle · T4–T5' },
      { label: 'Joints', value: 'Sternoclavicular · manubriosternal' },
    ],
    searchTerms: ['breastbone', 'manubrium', 'xiphoid', 'chest bone', 'sternal angle'],
  },
  {
    baseId: 'lumbar_vertebrae',
    name: 'Lumbar vertebrae',
    latin: 'Vertebrae lumbales',
    paired: false,
    region: 'spine-pelvis',
    group: 'Lumbar spine',
    division: 'Axial skeleton',
    tagline: 'The load-bearing foundation of the spine.',
    description:
      'Five massive vertebrae, L1 to L5, support the weight of the entire upper body. Their kidney-shaped bodies grow progressively larger toward the base, and their sturdy facet joints favour bending forward and backward while limiting rotation. Below the second lumbar vertebra, the spinal cord has already ended, leaving the cauda equina of nerve roots.',
    location:
      'Lower back, between the twelfth thoracic vertebra and the sacrum, behind the abdominal cavity.',
    function:
      'Carries and distributes upper-body weight to the pelvis, protects the cauda equina, and allows the trunk to flex, extend and side-bend.',
    facts: [
      { label: 'Vertebrae', value: '5 · L1–L5' },
      { label: 'Curvature', value: 'Lordotic (forward)' },
      { label: 'Load', value: 'Carries most of the upper body' },
    ],
    searchTerms: ['lower back', 'l-spine', 'lumbar', 'l1', 'l5', 'cauda equina'],
  },
  {
    baseId: 'intervertebral_discs',
    name: 'Intervertebral discs',
    latin: 'Disci intervertebrales',
    paired: false,
    region: 'spine-pelvis',
    group: 'Intervertebral joints',
    division: 'Axial skeleton',
    tagline: 'Cushions between every vertebra.',
    description:
      'Each disc is a tough, shock-absorbing pad between two vertebral bodies: a gelatinous nucleus pulposus sealed inside a layered annulus fibrosus. Twenty-three discs stack from the axis to the sacrum, making up roughly a quarter of the length of the spine before age and gravity slowly compress them.',
    location:
      'Between adjacent vertebral bodies from C2–C3 down to L5–S1, thickest in the lumbar region.',
    function:
      'Absorbs shock, distributes load evenly across the spine, and permits the bending, tilting and twisting of the vertebral column.',
    facts: [
      { label: 'Number', value: '23 in the adult spine' },
      { label: 'Structure', value: 'Nucleus pulposus + annulus fibrosus' },
      { label: 'Share of spine', value: 'About 25% of its length' },
    ],
    searchTerms: ['disc', 'discs', 'slipped disc', 'annulus', 'nucleus pulposus', 'cartilage'],
  },
  {
    baseId: 'sacrum',
    name: 'Sacrum',
    latin: 'Os sacrum',
    paired: false,
    region: 'spine-pelvis',
    group: 'Pelvic girdle',
    division: 'Axial skeleton',
    tagline: 'The keystone of the pelvis.',
    description:
      'Five sacral vertebrae fuse during adulthood into this wedge-shaped bone, broad at the top and tapering to the coccyx below. It sits like a keystone between the two hip bones, transmitting the weight of the upper body into the pelvis, and its canal carries the sacral nerve roots that supply the lower limbs and pelvic organs.',
    location:
      'Posterior midline of the pelvis, below the fifth lumbar vertebra and between the two iliac bones.',
    function:
      'Transfers load from the spine to the pelvis, stabilises the pelvic ring through the sacroiliac joints, and protects the cauda equina and sacral nerves.',
    facts: [
      { label: 'Fused vertebrae', value: '5 · S1–S5' },
      { label: 'Joints', value: 'Sacroiliac ×2 · sacrococcygeal' },
      { label: 'Role', value: 'Transfers load to the pelvis' },
    ],
    searchTerms: ['tailbone', 'sacral', 'sacroiliac', 'pelvis', 's1'],
  },
  {
    baseId: 'hip_bone',
    name: 'Hip bone',
    latin: 'Os coxae',
    aka: 'Innominate bone, pelvic bone',
    paired: true,
    region: 'spine-pelvis',
    group: 'Pelvic girdle',
    division: 'Appendicular skeleton',
    tagline: 'Three bones fused into one strong socket.',
    description:
      'Each hip bone is formed by the fusion of three bones — the ilium above, the ischium behind and below, and the pubis in front — which meet in the cup-shaped acetabulum that receives the head of the femur. Massive iliac blades anchor the gluteal and abdominal muscles, while the ring they complete protects the pelvic organs and carries the weight of the trunk.',
    location:
      'Lateral wall of the pelvis, one on each side, joining the sacrum behind and the opposite hip bone at the pubic symphysis in front.',
    function:
      'Transfers weight between spine and lower limbs, forms the hip socket, protects pelvic organs, and provides broad attachment for the muscles of posture, gait and the abdominal wall.',
    facts: [
      { label: 'Fused elements', value: 'Ilium · ischium · pubis' },
      { label: 'Socket', value: 'Acetabulum' },
      { label: 'Joints', value: 'Sacroiliac · pubic symphysis · hip' },
    ],
    searchTerms: ['pelvis', 'pelvic bone', 'ilium', 'ischium', 'pubis', 'acetabulum', 'innominate', 'os coxae'],
  },
  {
    baseId: 'clavicle',
    name: 'Clavicle',
    latin: 'Clavicula',
    aka: 'Collarbone',
    paired: true,
    region: 'upper-limb',
    group: 'Pectoral girdle',
    division: 'Appendicular skeleton',
    tagline: 'The strut that holds the shoulder open.',
    description:
      'The clavicle is a double-curved, S-shaped long bone that props the shoulder out from the chest so the arm can swing freely. It is the only bony link between the upper limb and the axial skeleton, and the first bone in the body to begin ossifying in the embryo. Its middle third is the most commonly fractured region in the body.',
    location:
      'Front of the shoulder, running horizontally from the top of the sternum to the acromion of the shoulder blade.',
    function:
      'Braces the shoulder away from the thorax, transfers forces from the arm to the trunk, and gives attachment to muscles of the neck, chest and shoulder.',
    facts: [
      { label: 'Shape', value: 'Double-curved “S”' },
      { label: 'Joints', value: 'Sternoclavicular & acromioclavicular' },
      { label: 'Role', value: 'Bony strut of the shoulder' },
    ],
    searchTerms: ['collarbone', 'shoulder', 'pectoral girdle', 'clavicula', 'sternoclavicular'],
  },
  {
    baseId: 'scapula',
    name: 'Shoulder blade',
    latin: 'Scapula',
    paired: true,
    region: 'upper-limb',
    group: 'Pectoral girdle',
    division: 'Appendicular skeleton',
    tagline: 'The gliding platform behind the arm.',
    description:
      "A flat, triangular bone that glides over the back of the rib cage, the scapula is the mobile base of the shoulder. Its shallow glenoid cavity receives the head of the humerus, while the acromion and coracoid process project as lever arms for ligaments and muscles. The rotator cuff muscles arise from its surface and keep the joint centred as the arm moves.",
    location:
      'Posterolateral thorax, one on each side, overlying the second to seventh ribs.',
    function:
      'Forms the socket of the shoulder, positions the glenoid for every arm movement, and anchors the rotator cuff and other muscles that move and stabilise the shoulder.',
    facts: [
      { label: 'Position', value: 'Posterior thorax · ribs 2–7' },
      { label: 'Socket', value: 'Glenoid cavity' },
      { label: 'Landmarks', value: 'Spine · acromion · coracoid process' },
    ],
    searchTerms: ['scapula', 'shoulder', 'glenoid', 'rotator cuff', 'acromion', 'coracoid', 'shoulder girdle'],
  },
  {
    baseId: 'humerus',
    name: 'Humerus',
    latin: 'Humerus',
    paired: true,
    region: 'upper-limb',
    group: 'Arm',
    division: 'Appendicular skeleton',
    tagline: 'The long lever of the upper arm.',
    description:
      'The humerus is the longest and largest bone of the upper limb. Its rounded head articulates with the glenoid cavity in a joint that favours mobility over stability; below, the trochlea and capitulum hinge with the ulna and radius at the elbow. Between them run the deltoid tuberosity and the radial groove, which cradles the radial nerve.',
    location:
      'Upper arm, from the shoulder joint above to the elbow joint below, on each side.',
    function:
      'Acts as the lever for shoulder and elbow movement, transmits forces along the arm, and provides attachment for the deltoid, rotator cuff, biceps, triceps and forearm muscles.',
    facts: [
      { label: 'Length', value: 'About 33 cm in adults' },
      { label: 'Joints', value: 'Glenohumeral · elbow' },
      { label: 'Landmarks', value: 'Head · tubercles · epicondyles' },
    ],
    searchTerms: ['upper arm', 'arm bone', 'shoulder joint', 'elbow', 'humerus'],
  },
  {
    baseId: 'radius',
    name: 'Radius',
    latin: 'Radius',
    paired: true,
    region: 'upper-limb',
    group: 'Forearm',
    division: 'Appendicular skeleton',
    tagline: 'The forearm bone that turns the hand.',
    description:
      'Lying on the thumb side of the forearm, the radius is narrow above and broad below. Its disc-shaped head spins within the radial notch of the ulna, letting the radius cross over the ulna during pronation so the palm can turn down. At the wrist, its broad distal surface carries most of the load transmitted from the hand.',
    location:
      'Lateral side of the forearm in anatomical position, running from the lateral elbow to the thumb side of the wrist.',
    function:
      'Rotates the forearm for pronation and supination, carries load from the hand to the elbow, and provides attachment for the biceps and the muscles that move the wrist and thumb.',
    facts: [
      { label: 'Side', value: 'Lateral · thumb side' },
      { label: 'Joints', value: 'Radioulnar ×2 · radiocarpal' },
      { label: 'Role', value: 'Forearm rotation & wrist load' },
    ],
    searchTerms: ['forearm', 'thumb side', 'wrist', 'pronation', 'supination', 'radius'],
  },
  {
    baseId: 'ulna',
    name: 'Ulna',
    latin: 'Ulna',
    paired: true,
    region: 'upper-limb',
    group: 'Forearm',
    division: 'Appendicular skeleton',
    tagline: 'The hinge that keeps the elbow true.',
    description:
      'The ulna lies on the little-finger side of the forearm and is the longer of the two forearm bones. Its hook-like trochlear notch grips the humerus in a tight hinge, giving the elbow its stability, while the olecranon forms the point of the elbow. Unlike the radius, the ulna does not take part directly in the wrist joint.',
    location:
      'Medial side of the forearm in anatomical position, from the elbow to the little-finger side of the wrist.',
    function:
      'Stabilises the elbow as a hinge, guides the radius during forearm rotation, and provides attachment for the triceps and the muscles that flex the wrist and fingers.',
    facts: [
      { label: 'Side', value: 'Medial · little-finger side' },
      { label: 'Joints', value: 'Humeroulnar · radioulnar ×2' },
      { label: 'Role', value: 'Hinge stability of the elbow' },
    ],
    searchTerms: ['forearm', 'elbow', 'olecranon', 'little finger side', 'ulna'],
  },
  {
    baseId: 'hand_bones',
    name: 'Hand bones',
    latin: 'Ossa manus',
    paired: true,
    region: 'upper-limb',
    group: 'Hand',
    division: 'Appendicular skeleton',
    tagline: 'Twenty-seven bones tuned for precision.',
    description:
      'Each hand contains 27 bones: eight carpals in two rows at the wrist, five metacarpals forming the palm and fourteen phalanges making the fingers. The saddle-shaped joint at the base of the thumb allows opposition, while the mobile carpals and long tendons let the hand both grip with power and manipulate with extraordinary fine control.',
    location:
      'Distal to the radius and ulna, forming the wrist, palm and five digits of each hand.',
    function:
      'Enables grip, pinch and fine manipulation, carries sensory feedback from the fingertips, and transmits forces from the forearm to whatever the hand holds.',
    facts: [
      { label: 'Bones', value: '27 per hand' },
      { label: 'Carpals · metacarpals', value: '8 · 5' },
      { label: 'Phalanges', value: '14 · two in the thumb' },
    ],
    searchTerms: ['hand', 'wrist', 'fingers', 'carpals', 'metacarpals', 'phalanges', 'thumb', 'knuckles'],
  },
  {
    baseId: 'femur',
    name: 'Femur',
    latin: 'Femur',
    aka: 'Thigh bone',
    paired: true,
    region: 'lower-limb',
    group: 'Thigh',
    division: 'Appendicular skeleton',
    tagline: 'The longest, strongest bone in the body.',
    description:
      'The femur is the longest, heaviest and strongest bone in the human body, accounting for roughly a quarter of adult height. Its spherical head sits in the acetabulum, offset from the shaft by an angled neck that widens the hip\'s range of motion. At its lower end, two large condyles roll and glide on the tibia, while the patella tracks over the front.',
    location:
      'Thigh, on each side, spanning from the hip joint above to the knee joint below.',
    function:
      'Carries body weight from the pelvis to the lower leg, acts as a powerful lever for walking, running and jumping, and houses marrow that produces blood cells.',
    facts: [
      { label: 'Length', value: 'About 48 cm · ~26% of height' },
      { label: 'Joints', value: 'Hip & knee' },
      { label: 'Landmarks', value: 'Head · neck · trochanters · condyles' },
    ],
    searchTerms: ['thigh', 'thigh bone', 'hip', 'knee', 'longest bone', 'femur'],
  },
  {
    baseId: 'patella',
    name: 'Kneecap',
    latin: 'Patella',
    paired: true,
    region: 'lower-limb',
    group: 'Knee',
    division: 'Appendicular skeleton',
    tagline: 'A sesamoid shield at the front of the knee.',
    description:
      'The patella is the largest sesamoid bone in the body: a flat, rounded triangle developed inside the tendon of the quadriceps muscle. It glides in the groove of the femur as the knee bends and straightens, shielding the joint surfaces behind it and holding the tendon away from the knee\'s axis of rotation.',
    location:
      'Anterior aspect of the knee joint, one on each side, embedded in the quadriceps tendon above the tibia.',
    function:
      'Increases the leverage of the quadriceps muscle, protects the front of the knee joint, and improves the efficiency of knee extension.',
    facts: [
      { label: 'Type', value: 'Sesamoid · largest in the body' },
      { label: 'Position', value: 'Quadriceps tendon · anterior knee' },
      { label: 'Role', value: 'Boosts quadriceps leverage' },
    ],
    searchTerms: ['knee', 'knee cap', 'kneecap', 'patella', 'sesamoid'],
  },
  {
    baseId: 'tibia',
    name: 'Tibia',
    latin: 'Tibia',
    aka: 'Shin bone',
    paired: true,
    region: 'lower-limb',
    group: 'Leg',
    division: 'Appendicular skeleton',
    tagline: 'The weight-bearing pillar of the lower leg.',
    description:
      'The tibia is the larger, medial bone of the lower leg and the second largest bone in the body. Its broad upper plateau receives the femoral condyles; its anterior border lies just beneath the skin as the shin. Distally it forms the medial malleolus and the roof of the ankle joint, carrying almost all the load that passes from knee to foot.',
    location:
      'Medial side of the lower leg, from the knee above to the ankle below, on each side.',
    function:
      'Carries weight from the femur to the foot, forms the main surface of the knee and ankle joints, and provides attachment for the muscles that move the knee, ankle and toes.',
    facts: [
      { label: 'Side', value: 'Medial · weight-bearing' },
      { label: 'Joints', value: 'Knee · ankle · tibiofibular' },
      { label: 'Landmarks', value: 'Plateaus · tuberosity · medial malleolus' },
    ],
    searchTerms: ['shin', 'shin bone', 'leg', 'knee', 'ankle', 'tibia'],
  },
  {
    baseId: 'fibula',
    name: 'Fibula',
    latin: 'Fibula',
    aka: 'Calf bone',
    paired: true,
    region: 'lower-limb',
    group: 'Leg',
    division: 'Appendicular skeleton',
    tagline: 'The slender stabiliser beside the shin.',
    description:
      'The fibula is the thin, lateral bone of the lower leg. Although it bears little direct body weight, it is far from dispensable: its head receives the biceps femoris tendon, its shaft anchors muscles that move the foot and toes, and its lower end forms the lateral malleolus that locks the ankle against side-to-side sway. The common fibular nerve winds around its neck.',
    location:
      'Lateral side of the lower leg, parallel to the tibia, from just below the knee to the outside of the ankle.',
    function:
      'Stabilises the ankle through the lateral malleolus, provides origin for muscles of the leg and foot, and completes the tibiofibular joints.',
    facts: [
      { label: 'Side', value: 'Lateral' },
      { label: 'Landmarks', value: 'Head · neck · lateral malleolus' },
      { label: 'Role', value: 'Muscle attachment & ankle stability' },
    ],
    searchTerms: ['calf', 'calf bone', 'ankle', 'lateral malleolus', 'fibula'],
  },
  {
    baseId: 'foot_bones',
    name: 'Foot bones',
    latin: 'Ossa pedis',
    paired: true,
    region: 'lower-limb',
    group: 'Foot',
    division: 'Appendicular skeleton',
    tagline: 'A sprung arch built for the long walk.',
    description:
      'Each foot is built from 26 bones: seven tarsals, including the talus that carries the leg and the calcaneus that forms the heel; five metatarsals; and fourteen phalanges. Together with small sesamoid bones beneath the first toe, they form three arches that store and return elastic energy with every step, absorbing impact and turning the foot into a rigid lever for push-off.',
    location:
      'Distal to the tibia and fibula, forming the ankle, heel, arch and toes of each foot.',
    function:
      'Supports body weight, absorbs ground reaction forces, adapts to uneven surfaces, and acts as a lever that propels the body forward during walking and running.',
    facts: [
      { label: 'Bones', value: '26 · plus two sesamoids' },
      { label: 'Tarsals · metatarsals', value: '7 · 5' },
      { label: 'Arches', value: 'Medial · lateral · transverse' },
    ],
    searchTerms: ['foot', 'feet', 'ankle', 'heel', 'toes', 'tarsals', 'metatarsals', 'phalanges', 'arch'],
  },
]

function slugSide(side: BoneSide): string {
  if (side === 'left') return 'l'
  if (side === 'right') return 'r'
  return ''
}

function buildBones(): Bone[] {
  const list: Bone[] = []

  for (const def of BASE_BONES) {
    const sides: readonly BoneSide[] = def.paired ? ['left', 'right'] : ['midline']

    for (const side of sides) {
      const id = side === 'midline' ? def.baseId : `${def.baseId}_${slugSide(side)}`
      const sideLabel = side === 'left' ? 'Left' : side === 'right' ? 'Right' : ''
      const anchor = BONE_ANCHORS[id]

      if (!anchor) throw new Error(`Missing anchor for bone "${id}"`)

      list.push({
        ...def,
        id,
        side,
        sideLabel,
        fullName: sideLabel ? `${sideLabel} ${def.name.charAt(0).toLowerCase()}${def.name.slice(1)}` : def.name,
        anchor,
        index: list.length,
      })
    }
  }

  return list
}

export const BONES: readonly Bone[] = buildBones()

export const BONE_BY_ID: Record<string, Bone> = Object.fromEntries(
  BONES.map((bone) => [bone.id, bone]),
) as Record<string, Bone>

export const DEFAULT_BONE_ID = 'skull'

export function filterBones(query: string, region: RegionId | 'all'): Bone[] {
  const tokens = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/\s+/)
    .filter(Boolean)

  return BONES.filter((bone) => {
    if (region !== 'all' && bone.region !== region) return false
    if (tokens.length === 0) return true

    const haystack = [
      bone.name,
      bone.latin,
      bone.aka ?? '',
      bone.group,
      REGION_BY_ID[bone.region].label,
      bone.division,
      bone.sideLabel,
      bone.tagline,
      bone.description,
      ...(bone.searchTerms ?? []),
    ]
      .join(' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')

    return tokens.every((token) => haystack.includes(token))
  })
}

export function groupBonesByRegion(bones: readonly Bone[]): Array<{ region: RegionMeta; bones: Bone[] }> {
  return REGIONS.map((region) => ({
    region,
    bones: bones.filter((bone) => bone.region === region.id),
  })).filter((entry) => entry.bones.length > 0)
}

export function getBoneNeighbors(id: string): { previous: Bone; next: Bone } {
  const index = BONES.findIndex((bone) => bone.id === id)
  const current = index >= 0 ? index : 0
  const previous = BONES[(current - 1 + BONES.length) % BONES.length]
  const next = BONES[(current + 1) % BONES.length]
  return { previous, next }
}

export function focusOffsetForBone(bone: Bone | null): number {
  if (!bone) return 0
  const centeredY = bone.anchor.y - MODEL_CENTER_Y
  return Math.max(-0.26, Math.min(0.26, centeredY * 0.36))
}

export function padIndex(value: number): string {
  return String(value + 1).padStart(2, '0')
}
