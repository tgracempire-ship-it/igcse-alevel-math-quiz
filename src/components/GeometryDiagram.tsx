import type { ReactNode } from 'react';

export type DiagramMode = 'problem' | 'solution';

export const DIAGRAM_QUESTION_IDS = new Set([
  'igcse-geo-1',
  'igcse-geo-2',
  'igcse-geo-3',
  'igcse-trig-1',
  'igcse-trig-2',
  'igcse-trig-3',
  'alevel-trig-3',
  'alevel-mech-1',
]);

export function hasGeometryDiagram(questionId: string): boolean {
  return DIAGRAM_QUESTION_IDS.has(questionId);
}

interface GeometryDiagramProps {
  questionId: string;
  mode: DiagramMode;
}

const C = {
  ink: 'var(--ink-primary)',
  muted: 'var(--ink-secondary)',
  faint: 'var(--border-strong)',
  teal: 'var(--accent-primary)',
  tealSoft: 'var(--accent-primary-soft)',
  warm: 'var(--accent-warm)',
  warmSoft: 'var(--accent-warm-soft)',
  correct: 'var(--correct)',
  correctSoft: 'var(--correct-soft)',
  wrong: 'var(--wrong)',
  surface: 'var(--bg-surface)',
};

function DiagramFrame({
  title,
  caption,
  mode,
  children,
}: {
  title: string;
  caption?: string;
  mode: DiagramMode;
  children: ReactNode;
}) {
  return (
    <figure className={`diagram-frame diagram-${mode}`}>
      <div className="diagram-header">
        <span className="diagram-badge">
          {mode === 'solution' ? 'Pictorial Explanation' : 'Diagram (not to scale)'}
        </span>
        <span className="diagram-title">{title}</span>
      </div>
      <div className="diagram-svg-wrap">{children}</div>
      {caption && <figcaption className="diagram-caption">{caption}</figcaption>}
    </figure>
  );
}

export function GeometryDiagram({ questionId, mode }: GeometryDiagramProps) {
  const isSol = mode === 'solution';

  switch (questionId) {
    /* 1. IGCSE Alternate Segment Theorem */
    case 'igcse-geo-1':
      return (
        <DiagramFrame
          mode={mode}
          title="Circle, Tangent & Alternate Segment"
          caption={
            isSol
              ? 'Warm amber arcs show equal angles by the Alternate Segment Theorem (∠BAT = ∠ACB = 64°); emerald shows ∠BAC = 180° − 64° − 71° = 45°.'
              : 'Tangent PT touches the circle at A, with ∠BAT = 64° and ∠ABC = 71°.'
          }
        >
          <svg viewBox="0 0 360 218" role="img" aria-label="Circle with tangent PT at A and inscribed triangle ABC">
            {/* Circle */}
            <circle cx="180" cy="108" r="72" fill="none" stroke={C.ink} strokeWidth="2" />
            {/* Tangent line PT at bottom A(180,180) */}
            <line x1="56" y1="180" x2="306" y2="180" stroke={isSol ? C.warm : C.ink} strokeWidth="2.2" />
            {/* Triangle ABC: A(180,180), B(236.7,63.7), C(135.7,51.3) */}
            <polygon
              points="180,180 236.7,63.7 135.7,51.3"
              fill={isSol ? C.tealSoft : 'none'}
              fillOpacity={isSol ? 0.45 : 0}
              stroke={C.ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Highlight chord AB in solution */}
            {isSol && (
              <line x1="180" y1="180" x2="236.7" y2="63.7" stroke={C.warm} strokeWidth="3.2" />
            )}

            {/* Angle BAT = 64° arc at A(180,180) from 0° to -64° */}
            <path
              d="M 212 180 A 32 32 0 0 0 194 151.2"
              fill="none"
              stroke={C.warm}
              strokeWidth="2.5"
            />
            <text x="217" y="170" fill={C.warm} fontSize="13" fontWeight="700">
              64°
            </text>

            {/* Angle ABC = 71° arc at B(236.7,63.7) */}
            <path
              d="M 214.9 61.1 A 22 22 0 0 0 227 83.4"
              fill="none"
              stroke={C.teal}
              strokeWidth="2.2"
            />
            <text x="193" y="82" fill={C.teal} fontSize="12.5" fontWeight="700">
              71°
            </text>

            {/* Angle ACB = 64° highlighted in solution (Alternate Segment!) */}
            {isSol && (
              <>
                <path
                  d="M 144.7 77.8 A 28 28 0 0 0 163.5 54.7"
                  fill="none"
                  stroke={C.warm}
                  strokeWidth="2.6"
                />
                <path
                  d="M 142.8 72.1 A 22 22 0 0 0 157.6 54"
                  fill="none"
                  stroke={C.warm}
                  strokeWidth="1.6"
                />
                <text x="147" y="92" fill={C.warm} fontSize="13" fontWeight="700">
                  64°
                </text>
                <text x="14" y="34" fill={C.warm} fontSize="11.5" fontWeight="700">
                  Alt. segment = 64°
                </text>
                <line x1="115" y1="36" x2="145" y2="62" stroke={C.warm} strokeWidth="1.3" strokeDasharray="3 2" />
              </>
            )}

            {/* Target angle BAC at A(180,180) */}
            <path
              d="M 192.3 154.8 A 28 28 0 0 0 170.9 153.5"
              fill="none"
              stroke={isSol ? C.correct : C.wrong}
              strokeWidth="2.8"
            />
            <text
              x="166"
              y="146"
              fill={isSol ? C.correct : C.wrong}
              fontSize="13"
              fontWeight="700"
            >
              {isSol ? '45°' : '?'}
            </text>

            {/* Points & Labels */}
            <circle cx="180" cy="180" r="3.5" fill={C.ink} />
            <circle cx="236.7" cy="63.7" r="3.5" fill={C.ink} />
            <circle cx="135.7" cy="51.3" r="3.5" fill={C.ink} />
            <text x="50" y="198" fill={C.muted} fontSize="13" fontWeight="600">P</text>
            <text x="176" y="200" fill={C.ink} fontSize="13.5" fontWeight="700">A</text>
            <text x="303" y="198" fill={C.muted} fontSize="13" fontWeight="600">T</text>
            <text x="245" y="61" fill={C.ink} fontSize="13.5" fontWeight="700">B</text>
            <text x="121" y="47" fill={C.ink} fontSize="13.5" fontWeight="700">C</text>
          </svg>
        </DiagramFrame>
      );

    /* 2. IGCSE Cyclic Quadrilateral & Reflex Centre Angle */
    case 'igcse-geo-2':
      return (
        <DiagramFrame
          mode={mode}
          title="Reflex Angle at Centre & Cyclic Quadrilateral"
          caption={
            isSol
              ? 'Method 1: reflex ∠AOC = 230° faces B directly ⇒ ∠ABC = 230° ÷ 2 = 115°. Method 2: obtuse ∠AOC = 130° ⇒ ∠ADC = 65° ⇒ ∠ABC = 180° − 65° = 115°.'
              : 'O is the centre of the circle with reflex ∠AOC = 230°. B lies on minor arc AC and D on major arc AC.'
          }
        >
          <svg viewBox="0 0 360 226" role="img" aria-label="Circle with centre O, reflex angle AOC 230 degrees, and cyclic quadrilateral ABCD">
            {/* Circle O(180,114), R=76 */}
            <circle cx="180" cy="114" r="76" fill="none" stroke={C.ink} strokeWidth="2" />
            {/* Cyclic quad ABCD: A(111.1,146.1), B(180,190), C(248.9,146.1), D(195.8,39.7) */}
            <polygon
              points="111.1,146.1 180,190 248.9,146.1 195.8,39.7"
              fill={isSol ? C.tealSoft : 'none'}
              fillOpacity={isSol ? 0.32 : 0}
              stroke={C.ink}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Radii OA and OC */}
            <line x1="180" y1="114" x2="111.1" y2="146.1" stroke={C.warm} strokeWidth="2.2" />
            <line x1="180" y1="114" x2="248.9" y2="146.1" stroke={C.warm} strokeWidth="2.2" />

            {/* Reflex angle 230° arc around top of O(180,114), radius 24 */}
            <path
              d="M 158.2 124.1 A 24 24 0 1 1 201.8 124.1"
              fill="none"
              stroke={C.warm}
              strokeWidth="2.6"
            />
            <text x="163" y="83" fill={C.warm} fontSize="13" fontWeight="700">
              230°
            </text>

            {/* Solution overlays: obtuse 130° at O, 65° at D, and 115° at B */}
            {isSol && (
              <>
                <path
                  d="M 163.7 121.6 A 18 18 0 0 0 196.3 121.6"
                  fill="none"
                  stroke={C.teal}
                  strokeWidth="2"
                  strokeDasharray="3 2"
                />
                <text x="166" y="143" fill={C.teal} fontSize="12" fontWeight="700">
                  130°
                </text>
                {/* Angle ADC = 65° */}
                <path
                  d="M 181.5 57.7 A 23 23 0 0 0 206.1 60.3"
                  fill="none"
                  stroke={C.teal}
                  strokeWidth="2.2"
                />
                <text x="180" y="72" fill={C.teal} fontSize="11.5" fontWeight="700">
                  65°
                </text>
                <text x="262" y="72" fill={C.correct} fontSize="11.5" fontWeight="700">
                  230° ÷ 2 = 115°
                </text>
                <text x="262" y="90" fill={C.teal} fontSize="11" fontWeight="600">
                  (180° − 65° = 115°)
                </text>
              </>
            )}

            {/* Target angle ABC at B(180,190) */}
            <path
              d="M 199.5 177.6 A 23 23 0 0 0 160.5 177.6"
              fill="none"
              stroke={isSol ? C.correct : C.wrong}
              strokeWidth="2.8"
            />
            <text
              x={isSol ? '167' : '176'}
              y="173"
              fill={isSol ? C.correct : C.wrong}
              fontSize="13"
              fontWeight="700"
            >
              {isSol ? '115°' : '?'}
            </text>

            {/* Points & Labels */}
            <circle cx="180" cy="114" r="3.5" fill={C.warm} />
            <circle cx="111.1" cy="146.1" r="3.5" fill={C.ink} />
            <circle cx="248.9" cy="146.1" r="3.5" fill={C.ink} />
            <circle cx="180" cy="190" r="3.5" fill={C.ink} />
            <circle cx="195.8" cy="39.7" r="3.5" fill={C.ink} />

            <text x="186" y="110" fill={C.warm} fontSize="12.5" fontWeight="700">O</text>
            <text x="93" y="152" fill={C.ink} fontSize="13.5" fontWeight="700">A</text>
            <text x="255" y="152" fill={C.ink} fontSize="13.5" fontWeight="700">C</text>
            <text x="175" y="210" fill={C.ink} fontSize="13.5" fontWeight="700">B</text>
            <text x="193" y="29" fill={C.ink} fontSize="13.5" fontWeight="700">D</text>
          </svg>
        </DiagramFrame>
      );

    /* 3. IGCSE Vectors & Ratio Division */
    case 'igcse-geo-3':
      return (
        <DiagramFrame
          mode={mode}
          title="Position Vector & Ratio Division (AP : PB = 2 : 3)"
          caption={
            isSol
              ? 'Follow the route O → A → P: start with a, then travel 2/5 along AB = b − a to reach OP = (3/5)a + (2/5)b.'
              : 'Point P divides side AB internally in the ratio 2 : 3 (2 + 3 = 5 total parts).'
          }
        >
          <svg viewBox="0 0 360 212" role="img" aria-label="Triangle OAB with vectors a, b and point P dividing AB in ratio 2 to 3">
            <defs>
              <marker id="arrow-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={C.ink} />
              </marker>
              <marker id="arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={C.teal} />
              </marker>
              <marker id="arrow-warm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={C.warm} />
              </marker>
              <marker id="arrow-correct" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={C.correct} />
              </marker>
            </defs>

            {/* Side AB */}
            <line x1="135" y1="40" x2="305" y2="150" stroke={C.faint} strokeWidth="2.2" />

            {/* Vector OA = a */}
            <line
              x1="55"
              y1="178"
              x2="132"
              y2="45"
              stroke={isSol ? C.teal : C.ink}
              strokeWidth={isSol ? 2.8 : 2.2}
              markerEnd={isSol ? 'url(#arrow-teal)' : 'url(#arrow-ink)'}
            />
            {/* Vector OB = b */}
            <line
              x1="55"
              y1="178"
              x2="300"
              y2="151"
              stroke={C.ink}
              strokeWidth="2.2"
              markerEnd="url(#arrow-ink)"
            />

            {/* Vector AP highlighted in solution */}
            {isSol && (
              <line
                x1="135"
                y1="40"
                x2="199"
                y2="81.5"
                stroke={C.warm}
                strokeWidth="3"
                markerEnd="url(#arrow-warm)"
              />
            )}

            {/* Target vector OP */}
            <line
              x1="55"
              y1="178"
              x2="199"
              y2="87"
              stroke={isSol ? C.correct : C.wrong}
              strokeWidth="2.4"
              strokeDasharray={isSol ? 'none' : '5 4'}
              markerEnd={isSol ? 'url(#arrow-correct)' : 'url(#arrow-ink)'}
            />

            {/* Ratio segment labels */}
            <text x="172" y="53" fill={C.warm} fontSize="12.5" fontWeight="700">
              {isSol ? '2/5 (b − a)' : '2 parts'}
            </text>
            <text x="255" y="108" fill={C.muted} fontSize="12" fontWeight="600">
              3 parts
            </text>

            {/* Vector labels */}
            <text x="78" y="102" fill={isSol ? C.teal : C.ink} fontSize="14" fontWeight="700">
              a
            </text>
            <text x="180" y="182" fill={C.ink} fontSize="14" fontWeight="700">
              b
            </text>
            <text
              x={isSol ? '122' : '136'}
              y={isSol ? '144' : '135'}
              fill={isSol ? C.correct : C.wrong}
              fontSize="12.5"
              fontWeight="700"
            >
              {isSol ? 'OP = ⅗a + ⅖b' : 'OP = ?'}
            </text>

            {/* Vertices */}
            <circle cx="55" cy="178" r="3.5" fill={C.ink} />
            <circle cx="135" cy="40" r="3.5" fill={C.ink} />
            <circle cx="305" cy="150" r="3.5" fill={C.ink} />
            <circle cx="203" cy="84" r="4.5" fill={isSol ? C.correct : C.warm} />

            <text x="38" y="188" fill={C.ink} fontSize="13.5" fontWeight="700">O</text>
            <text x="129" y="29" fill={C.ink} fontSize="13.5" fontWeight="700">A</text>
            <text x="313" y="156" fill={C.ink} fontSize="13.5" fontWeight="700">B</text>
            <text x="210" y="77" fill={isSol ? C.correct : C.warm} fontSize="13.5" fontWeight="700">P</text>
          </svg>
        </DiagramFrame>
      );

    /* 4. IGCSE Cosine Rule — Obtuse Triangle 7, 9, 13 */
    case 'igcse-trig-1':
      return (
        <DiagramFrame
          mode={mode}
          title="Cosine Rule on an Obtuse Triangle (7, 9, 13)"
          caption={
            isSol
              ? 'Side PR = 13 sits opposite ∠PQR. Because 13² (169) > 7² + 9² (130), ∠PQR is obtuse and cos(∠PQR) = −13/42 is negative.'
              : 'All three side lengths are known (SSS) — find cos(∠PQR).'
          }
        >
          <svg viewBox="0 0 360 206" role="img" aria-label="Obtuse triangle PQR with sides 7 cm, 9 cm, and 13 cm">
            {/* Exact scaled vertices: Q(125,166), R(305,166), P(81.7,32.9) */}
            <polygon
              points="81.7,32.9 125,166 305,166"
              fill={isSol ? C.tealSoft : 'none'}
              fillOpacity={isSol ? 0.32 : 0}
              stroke={C.ink}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {isSol && (
              <>
                {/* Adjacent sides in teal */}
                <line x1="81.7" y1="32.9" x2="125" y2="166" stroke={C.teal} strokeWidth="3" />
                <line x1="125" y1="166" x2="305" y2="166" stroke={C.teal} strokeWidth="3" />
                {/* Opposite side PR = 13 in warm amber */}
                <line x1="81.7" y1="32.9" x2="305" y2="166" stroke={C.warm} strokeWidth="3.2" />
              </>
            )}

            {/* Obtuse angle arc at Q(125,166) */}
            <path
              d="M 155 166 A 30 30 0 0 0 115.7 137.5"
              fill="none"
              stroke={isSol ? C.correct : C.wrong}
              strokeWidth="2.8"
            />
            <text x="145" y="142" fill={isSol ? C.correct : C.wrong} fontSize="12.5" fontWeight="700">
              {isSol ? 'obtuse (>90°)' : '∠Q = ?'}
            </text>

            {/* Side Labels */}
            <text x="52" y="110" fill={isSol ? C.teal : C.ink} fontSize="13" fontWeight="700">
              7 cm
            </text>
            <text x="200" y="186" fill={isSol ? C.teal : C.ink} fontSize="13" fontWeight="700">
              9 cm
            </text>
            <text x="204" y="88" fill={isSol ? C.warm : C.ink} fontSize="13" fontWeight="700">
              {isSol ? '13 cm (opp. side c)' : '13 cm'}
            </text>

            {/* Vertices */}
            <circle cx="81.7" cy="32.9" r="3.5" fill={C.ink} />
            <circle cx="125" cy="166" r="3.5" fill={C.ink} />
            <circle cx="305" cy="166" r="3.5" fill={C.ink} />
            <text x="72" y="23" fill={C.ink} fontSize="13.5" fontWeight="700">P</text>
            <text x="112" y="184" fill={C.ink} fontSize="13.5" fontWeight="700">Q</text>
            <text x="313" y="172" fill={C.ink} fontSize="13.5" fontWeight="700">R</text>
          </svg>
        </DiagramFrame>
      );

    /* 5. IGCSE Sector Area & Perimeter */
    case 'igcse-trig-2':
      return (
        <DiagramFrame
          mode={mode}
          title="Circular Sector Perimeter = Curved Arc + 2 Radii"
          caption={
            isSol
              ? 'Total perimeter combines the curved arc (5π cm, teal) PLUS both straight radii (12 + 12 = 24 cm, amber) = (5π + 24) cm.'
              : 'Sector of radius 12 cm with shaded area 30π cm².'
          }
        >
          <svg viewBox="0 0 360 212" role="img" aria-label="Circle sector of radius 12 cm and area 30 pi square cm">
            {/* Sector O(100,176), R=132, A(232,176), B(134.2,48.5) — exact 75° */}
            <path
              d="M 100 176 L 232 176 A 132 132 0 0 0 134.2 48.5 Z"
              fill={C.tealSoft}
              fillOpacity="0.55"
              stroke={C.ink}
              strokeWidth="2"
            />
            {isSol && (
              <>
                {/* Highlight 2 straight radii in amber */}
                <line x1="100" y1="176" x2="232" y2="176" stroke={C.warm} strokeWidth="3.4" />
                <line x1="100" y1="176" x2="134.2" y2="48.5" stroke={C.warm} strokeWidth="3.4" />
                {/* Highlight curved arc in teal */}
                <path
                  d="M 232 176 A 132 132 0 0 0 134.2 48.5"
                  fill="none"
                  stroke={C.correct}
                  strokeWidth="4"
                />
              </>
            )}

            {/* Angle arc */}
            <path d="M 128 176 A 28 28 0 0 0 107.2 149" fill="none" stroke={C.ink} strokeWidth="1.8" />
            <text x="129" y="156" fill={C.muted} fontSize="12" fontWeight="600">
              {isSol ? '75°' : 'θ'}
            </text>

            {/* Interior Area label */}
            <text x="142" y="128" fill={C.ink} fontSize="13.5" fontWeight="700">
              Area = 30π cm²
            </text>

            {/* Radii labels */}
            <text x="150" y="196" fill={isSol ? C.warm : C.ink} fontSize="13" fontWeight="700">
              12 cm
            </text>
            <text x="64" y="114" fill={isSol ? C.warm : C.ink} fontSize="13" fontWeight="700">
              12 cm
            </text>

            {/* Arc label */}
            <text x="218" y="88" fill={isSol ? C.correct : C.muted} fontSize="13" fontWeight="700">
              {isSol ? 'Arc = 5π cm' : 'Arc = ?'}
            </text>
            {isSol && (
              <text x="218" y="107" fill={C.warm} fontSize="11.5" fontWeight="700">
                + 2 radii (24 cm)
              </text>
            )}

            <circle cx="100" cy="176" r="3.5" fill={C.ink} />
            <text x="84" y="186" fill={C.ink} fontSize="13" fontWeight="700">O</text>
          </svg>
        </DiagramFrame>
      );

    /* 6. IGCSE Bearings */
    case 'igcse-trig-3':
      return (
        <DiagramFrame
          mode={mode}
          title="Parallel North Lines & Back-Bearing"
          caption={
            isSol
              ? 'Co-interior angle at B is 180° − 118° = 62° (amber). Measuring clockwise from North at B gives 360° − 62° = 298° (emerald).'
              : 'Bearings are measured clockwise from North (N). Find the bearing of A from B.'
          }
        >
          <svg viewBox="0 0 360 218" role="img" aria-label="Bearings diagram with parallel North lines at A and B">
            {/* North lines at A(112,92) and B(236,158) */}
            <line x1="112" y1="92" x2="112" y2="24" stroke={C.ink} strokeWidth="2" />
            <path d="M 107 32 L 112 22 L 117 32" fill="none" stroke={C.ink} strokeWidth="2" />
            <text x="107" y="17" fill={C.ink} fontSize="12.5" fontWeight="700">N</text>

            <line x1="236" y1="158" x2="236" y2="48" stroke={C.ink} strokeWidth="2" />
            <path d="M 231 56 L 236 46 L 241 56" fill="none" stroke={C.ink} strokeWidth="2" />
            <text x="231" y="40" fill={C.ink} fontSize="12.5" fontWeight="700">N</text>

            {/* Line AB */}
            <line x1="112" y1="92" x2="236" y2="158" stroke={C.teal} strokeWidth="2.5" />

            {/* Forward bearing 118° clockwise at A(112,92), r=26 */}
            <path
              d="M 112 66 A 26 26 0 0 1 135 104.2"
              fill="none"
              stroke={C.teal}
              strokeWidth="2.5"
            />
            <text x="140" y="77" fill={C.teal} fontSize="13" fontWeight="700">
              118°
            </text>

            {/* Back-bearing reflex arc 298° clockwise at B(236,158), r=28 */}
            <path
              d="M 236 130 A 28 28 0 1 1 211.3 144.8"
              fill="none"
              stroke={isSol ? C.correct : C.wrong}
              strokeWidth="2.8"
            />
            <text x="268" y="176" fill={isSol ? C.correct : C.wrong} fontSize="13" fontWeight="700">
              {isSol ? '298°' : '?'}
            </text>

            {/* Co-interior angle 62° at B in solution */}
            {isSol && (
              <>
                <path
                  d="M 236 138 A 20 20 0 0 0 218.3 148.6"
                  fill="none"
                  stroke={C.warm}
                  strokeWidth="2.5"
                />
                <text x="196" y="128" fill={C.warm} fontSize="12.5" fontWeight="700">
                  62°
                </text>
              </>
            )}

            <circle cx="112" cy="92" r="4" fill={C.ink} />
            <circle cx="236" cy="158" r="4" fill={C.ink} />
            <text x="92" y="98" fill={C.ink} fontSize="13.5" fontWeight="700">A</text>
            <text x="233" y="205" fill={C.ink} fontSize="13.5" fontWeight="700">B</text>
          </svg>
        </DiagramFrame>
      );

    /* 7. A-Level Circle Tangent Coordinate Geometry */
    case 'alevel-trig-3':
      return (
        <DiagramFrame
          mode={mode}
          title="Circle Radius ⊥ Tangent at P(7, 1)"
          caption={
            isSol
              ? 'Centre C(3, −2) to P(7, 1) has rise 3 and run 4 (m = 3/4, amber). The perpendicular tangent at P has gradient −4/3 (emerald) ⇒ 4x + 3y = 31.'
              : 'Circle (x − 3)² + (y + 2)² = 25 with point P(7, 1) on the circumference.'
          }
        >
          <svg viewBox="0 0 360 222" role="img" aria-label="Coordinate plane showing circle centred at (3,-2), radius to P(7,1), and perpendicular tangent">
            {/* Axes: Origin at (128,108), scale 14 px/unit */}
            <line x1="28" y1="108" x2="334" y2="108" stroke={C.faint} strokeWidth="1.4" />
            <line x1="128" y1="14" x2="128" y2="212" stroke={C.faint} strokeWidth="1.4" />
            <text x="326" y="102" fill={C.muted} fontSize="11.5" fontStyle="italic">x</text>
            <text x="134" y="22" fill={C.muted} fontSize="11.5" fontStyle="italic">y</text>

            {/* Circle: C(170, 136), r=70 */}
            <circle cx="170" cy="136" r="70" fill={isSol ? C.tealSoft : 'none'} fillOpacity={isSol ? 0.25 : 0} stroke={C.ink} strokeWidth="2" />

            {/* Radius CP from C(170,136) to P(226,94) */}
            <line x1="170" y1="136" x2="226" y2="94" stroke={C.warm} strokeWidth="2.5" />

            {/* Tangent line at P(226,94), direction (3,4) in SVG */}
            <line
              x1="181"
              y1="34"
              x2="271"
              y2="154"
              stroke={isSol ? C.correct : C.teal}
              strokeWidth="2.6"
              strokeDasharray={isSol ? 'none' : '5 4'}
            />

            {/* Right-angle marker at P(226,94) */}
            <path
              d="M 218 100 L 212 92 L 220 86"
              fill="none"
              stroke={C.ink}
              strokeWidth="1.7"
            />

            {/* Rise & Run triangle in solution */}
            {isSol && (
              <>
                <line x1="170" y1="136" x2="226" y2="136" stroke={C.warm} strokeWidth="1.5" strokeDasharray="3 2" />
                <line x1="226" y1="136" x2="226" y2="94" stroke={C.warm} strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="188" y="150" fill={C.warm} fontSize="11" fontWeight="700">Δx = 4</text>
                <text x="230" y="122" fill={C.warm} fontSize="11" fontWeight="700">Δy = 3</text>
                <text x="242" y="54" fill={C.correct} fontSize="12" fontWeight="700">m = −4/3</text>
                <text x="242" y="70" fill={C.correct} fontSize="12" fontWeight="700">4x + 3y = 31</text>
              </>
            )}

            <circle cx="170" cy="136" r="3.5" fill={C.warm} />
            <circle cx="226" cy="94" r="4" fill={isSol ? C.correct : C.teal} />
            <text x="132" y="154" fill={C.warm} fontSize="12" fontWeight="700">C(3, −2)</text>
            <text x="234" y="92" fill={C.ink} fontSize="12.5" fontWeight="700">P(7, 1)</text>
          </svg>
        </DiagramFrame>
      );

    /* 8. A-Level Mechanics Inclined Plane Free-Body Diagram */
    case 'alevel-mech-1':
      return (
        <DiagramFrame
          mode={mode}
          title="Rough 30° Inclined Plane — Force Resolution"
          caption={
            isSol
              ? 'Weight mg = 40 N splits into 40 cos 30° = 20√3 N balancing R (teal) and 40 sin 30° = 20 N down the slope against friction F = 4√3 N (amber).'
              : '4 kg block released on a rough 30° plane with coefficient of friction μ = 0.2.'
          }
        >
          <svg viewBox="0 0 360 220" role="img" aria-label="4 kg block on a rough 30 degree inclined plane with force vectors">
            <defs>
              <marker id="m-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={C.teal} />
              </marker>
              <marker id="m-warm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={C.warm} />
              </marker>
              <marker id="m-correct" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={C.correct} />
              </marker>
              <marker id="m-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill={C.ink} />
              </marker>
            </defs>

            {/* Wedge triangle: exact 30° slope */}
            <polygon
              points="56,56 306,200 56,200"
              fill={C.tealSoft}
              fillOpacity="0.28"
              stroke={C.ink}
              strokeWidth="2"
            />
            {/* 30° angle arc at bottom-right (306,200) */}
            <path d="M 264 200 A 42 42 0 0 1 269.6 179" fill="none" stroke={C.ink} strokeWidth="1.8" />
            <text x="238" y="194" fill={C.ink} fontSize="12.5" fontWeight="700">30°</text>

            {/* Block on slope rotated +30° around (178, 114) */}
            <g transform="translate(178, 114) rotate(30)">
              <rect
                x="-24"
                y="-15"
                width="48"
                height="28"
                rx="3"
                fill={C.surface}
                stroke={C.ink}
                strokeWidth="2.2"
              />
              <text x="-13" y="4" fill={C.ink} fontSize="11.5" fontWeight="700">4 kg</text>
            </g>

            {/* Force arrows shown clearly in solution mode */}
            {isSol ? (
              <>
                {/* Normal reaction R perpendicular up-right */}
                <line x1="178" y1="114" x2="210" y2="58" stroke={C.teal} strokeWidth="2.6" markerEnd="url(#m-teal)" />
                <text x="215" y="55" fill={C.teal} fontSize="12" fontWeight="700">R = 20√3 N</text>

                {/* Friction F up-slope */}
                <line x1="178" y1="114" x2="122" y2="82" stroke={C.warm} strokeWidth="2.6" markerEnd="url(#m-warm)" />
                <text x="64" y="64" fill={C.warm} fontSize="11.5" fontWeight="700">F = μR = 4√3 N</text>

                {/* Weight mg straight down */}
                <line x1="178" y1="114" x2="178" y2="184" stroke={C.ink} strokeWidth="2.2" markerEnd="url(#m-ink)" />
                <text x="150" y="196" fill={C.ink} fontSize="11.5" fontWeight="700">mg = 40 N</text>

                {/* Resolved components (dashed) */}
                <line x1="178" y1="114" x2="148" y2="166" stroke={C.teal} strokeWidth="1.7" strokeDasharray="4 3" markerEnd="url(#m-teal)" />
                <text x="72" y="168" fill={C.teal} fontSize="11" fontWeight="600">40 cos 30°</text>

                <line x1="178" y1="114" x2="232" y2="145" stroke={C.correct} strokeWidth="2.4" strokeDasharray="4 3" markerEnd="url(#m-correct)" />
                <text x="236" y="144" fill={C.correct} fontSize="11.5" fontWeight="700">40 sin 30° = 20 N</text>
              </>
            ) : (
              <>
                {/* Simple motion arrow down slope */}
                <line x1="214" y1="120" x2="256" y2="144" stroke={C.warm} strokeWidth="2.4" markerEnd="url(#m-warm)" />
                <text x="235" y="122" fill={C.warm} fontSize="12" fontWeight="700">a = ?</text>
                <text x="122" y="66" fill={C.muted} fontSize="12" fontWeight="600">μ = 0.2</text>
              </>
            )}
          </svg>
        </DiagramFrame>
      );

    default:
      return null;
  }
}
