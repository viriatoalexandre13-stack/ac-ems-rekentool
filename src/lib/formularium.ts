export type FormulaSymbol = {
  symbol: string
  meaning: string
  unit: string
}

export type FormulaEntry = {
  id: string
  category: string
  name: string
  latex: string
  plain: string
  symbols: FormulaSymbol[]
  note?: string
}

export const FORMULA_CATEGORIES = [
  'Sinussignaal',
  'Hoeken en fase',
  'Impedantie',
  'Parallelschakeling',
  'Serieschakeling',
  'Vermogen',
  'Driefasennet',
  'Transformator',
] as const

export const FORMULARIUM: FormulaEntry[] = [
  {
    id: 'f-period',
    category: 'Sinussignaal',
    name: 'Frequentie en periode',
    latex: 'f = \\dfrac{1}{T}',
    plain: 'f = 1/T',
    symbols: [
      { symbol: 'f', meaning: 'frequentie', unit: 'Hz' },
      { symbol: 'T', meaning: 'periode', unit: 's' },
    ],
  },
  {
    id: 'ig-charge',
    category: 'Sinussignaal',
    name: 'Gemiddelde stroom uit lading',
    latex: 'I_g = \\dfrac{Q_+ - Q_-}{T}',
    plain: 'Ig = (Q+ − Q−) / T',
    symbols: [
      { symbol: 'Ig', meaning: 'gemiddelde stroom', unit: 'A' },
      { symbol: 'Q+', meaning: 'positieve lading', unit: 'C' },
      { symbol: 'Q−', meaning: 'negatieve lading', unit: 'C' },
      { symbol: 'T', meaning: 'periode', unit: 's' },
    ],
  },
  {
    id: 'utt',
    category: 'Sinussignaal',
    name: 'Top-tot-topwaarde',
    latex: 'U_{tt} = U_{t+} - U_{t-} \\qquad U_{tt} = 2 \\cdot U_m \\qquad I_{tt} = 2 \\cdot I_m',
    plain: 'Utt = Ut+ − Ut− ; Utt = 2 · Um ; Itt = 2 · Im',
    symbols: [
      { symbol: 'Utt', meaning: 'top-tot-topspanning', unit: 'V' },
      { symbol: 'Itt', meaning: 'top-tot-topstroom', unit: 'A' },
      { symbol: 'Um, Im', meaning: 'topwaarde', unit: 'V, A' },
    ],
  },
  {
    id: 'peak-def',
    category: 'Sinussignaal',
    name: 'Topwaarde',
    latex: 'U_m = U_{t+} \\qquad I_m = I_{t+}',
    plain: 'Um = Ut+ ; Im = It+',
    symbols: [
      { symbol: 'Um', meaning: 'topspanning', unit: 'V' },
      { symbol: 'Im', meaning: 'topstroom', unit: 'A' },
    ],
  },
  {
    id: 'rms',
    category: 'Sinussignaal',
    name: 'Effectieve waarde',
    latex: 'U_m = \\sqrt{2} \\cdot U \\qquad I_m = \\sqrt{2} \\cdot I',
    plain: 'Um = √2 · U ; Im = √2 · I',
    symbols: [
      { symbol: 'U, I', meaning: 'effectieve spanning en stroom', unit: 'V, A' },
      { symbol: 'Um, Im', meaning: 'topwaarde', unit: 'V, A' },
    ],
    note: 'In dit formularium staan U en I voor de effectieve waarde.',
  },
  {
    id: 'average',
    category: 'Sinussignaal',
    name: 'Gemiddelde waarde na gelijkrichting',
    latex: 'U_g = \\dfrac{2}{\\pi} \\cdot U_m \\qquad I_g = \\dfrac{2}{\\pi} \\cdot I_m',
    plain: 'Ug = (2/π) · Um ; Ig = (2/π) · Im',
    symbols: [
      { symbol: 'Ug, Ig', meaning: 'gemiddelde waarde', unit: 'V, A' },
      { symbol: 'Um, Im', meaning: 'topwaarde', unit: 'V, A' },
    ],
  },
  {
    id: 'angle-convert',
    category: 'Hoeken en fase',
    name: 'Graden en radialen',
    latex: '\\alpha(\\mathrm{rad}) = \\alpha(^\\circ) \\cdot \\dfrac{\\pi}{180} \\qquad \\alpha(^\\circ) = \\alpha(\\mathrm{rad}) \\cdot \\dfrac{180}{\\pi}',
    plain: 'α(rad) = α(°) · π/180 ; α(°) = α(rad) · 180/π',
    symbols: [
      { symbol: 'α', meaning: 'hoek', unit: '° of rad' },
    ],
  },
  {
    id: 'omega',
    category: 'Hoeken en fase',
    name: 'Hoeksnelheid',
    latex: '\\omega = 2\\pi \\cdot f',
    plain: 'ω = 2π · f',
    symbols: [
      { symbol: 'ω', meaning: 'hoeksnelheid', unit: 'rad/s' },
      { symbol: 'f', meaning: 'frequentie', unit: 'Hz' },
    ],
  },
  {
    id: 'phase-time',
    category: 'Hoeken en fase',
    name: 'Ogenblikkelijke fase',
    latex: '\\varphi_t = \\varphi_0 + \\omega \\cdot t',
    plain: 'φt = φ0 + ω · t',
    symbols: [
      { symbol: 'φt', meaning: 'fase op tijdstip t', unit: 'rad' },
      { symbol: 'φ0', meaning: 'beginfase', unit: 'rad' },
      { symbol: 't', meaning: 'tijd', unit: 's' },
    ],
  },
  {
    id: 'instant-u',
    category: 'Hoeken en fase',
    name: 'Ogenblikkelijke spanning',
    latex: 'u_t = U_m \\cdot \\sin(\\varphi_t)',
    plain: 'ut = Um · sin(φt)',
    symbols: [
      { symbol: 'ut', meaning: 'ogenblikkelijke spanning', unit: 'V' },
      { symbol: 'Um', meaning: 'topspanning', unit: 'V' },
    ],
  },
  {
    id: 'z-def',
    category: 'Impedantie',
    name: 'Impedantie als fasor',
    latex: '\\overline{Z} = \\dfrac{U_Z}{I_Z} \\angle \\varphi^\\circ \\qquad \\overline{Z_R} = Z_R \\angle 0^\\circ \\qquad \\overline{Z_C} = X_C \\angle -90^\\circ \\qquad \\overline{Z_L} = X_L \\angle +90^\\circ',
    plain: 'Z = UZ/IZ ∠ φ° ; ZR ∠ 0° ; ZC = XC ∠ −90° ; ZL = XL ∠ +90°',
    symbols: [
      { symbol: 'Z', meaning: 'impedantie', unit: 'Ω' },
      { symbol: 'φ', meaning: 'fasehoek', unit: '°' },
    ],
  },
  {
    id: 'xc',
    category: 'Impedantie',
    name: 'Capacitieve reactantie',
    latex: 'X_C = \\dfrac{1}{\\omega \\cdot C} = \\dfrac{1}{2\\pi \\cdot f \\cdot C}',
    plain: 'XC = 1/(ω · C) = 1/(2π · f · C)',
    symbols: [
      { symbol: 'XC', meaning: 'capacitieve reactantie', unit: 'Ω' },
      { symbol: 'C', meaning: 'capaciteit', unit: 'F' },
    ],
  },
  {
    id: 'xl',
    category: 'Impedantie',
    name: 'Inductieve reactantie',
    latex: 'X_L = \\omega L = 2\\pi \\cdot f \\cdot L',
    plain: 'XL = ωL = 2π · f · L',
    symbols: [
      { symbol: 'XL', meaning: 'inductieve reactantie', unit: 'Ω' },
      { symbol: 'L', meaning: 'zelfinductie', unit: 'H' },
    ],
  },
  {
    id: 'parallel-r',
    category: 'Parallelschakeling',
    name: 'Vervangingsweerstand parallel',
    latex: '\\dfrac{1}{R_v} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2} + \\dfrac{1}{R_3}',
    plain: '1/Rv = 1/R1 + 1/R2 + 1/R3',
    symbols: [{ symbol: 'Rv', meaning: 'vervangingsweerstand', unit: 'Ω' }],
  },
  {
    id: 'parallel-l',
    category: 'Parallelschakeling',
    name: 'Vervangingsspoel parallel',
    latex: '\\dfrac{1}{L_v} = \\dfrac{1}{L_1} + \\dfrac{1}{L_2} + \\dfrac{1}{L_3}',
    plain: '1/Lv = 1/L1 + 1/L2 + 1/L3',
    symbols: [{ symbol: 'Lv', meaning: 'vervangingszelfinductie', unit: 'H' }],
  },
  {
    id: 'parallel-c',
    category: 'Parallelschakeling',
    name: 'Vervangingscondensator parallel',
    latex: 'C_v = C_1 + C_2 + C_3',
    plain: 'Cv = C1 + C2 + C3',
    symbols: [{ symbol: 'Cv', meaning: 'vervangingscapaciteit', unit: 'F' }],
  },
  {
    id: 'parallel-i',
    category: 'Parallelschakeling',
    name: 'Stroom in een parallel-RLC-kring',
    latex: 'I = \\sqrt{I_R^2 + (I_L - I_C)^2}',
    plain: 'I = √(IR² + (IL − IC)²)',
    symbols: [
      { symbol: 'I', meaning: 'totale stroom', unit: 'A' },
      { symbol: 'IR, IL, IC', meaning: 'deelstromen', unit: 'A' },
    ],
  },
  {
    id: 'parallel-phi',
    category: 'Parallelschakeling',
    name: 'Fasehoek parallel',
    latex: '\\sin(\\varphi) = \\dfrac{I_L - I_C}{I} \\qquad \\cos(\\varphi) = \\dfrac{I_R}{I} \\qquad \\mathrm{tg}(\\varphi) = \\dfrac{I_L - I_C}{I_R}',
    plain: 'sin(φ) = (IL − IC)/I ; cos(φ) = IR/I ; tg(φ) = (IL − IC)/IR',
    symbols: [{ symbol: 'φ', meaning: 'fasehoek tussen U en I', unit: '°' }],
  },
  {
    id: 'parallel-z',
    category: 'Parallelschakeling',
    name: 'Impedantie parallel-RLC',
    latex: '\\dfrac{1}{Z} = \\sqrt{\\left(\\dfrac{1}{R}\\right)^2 + \\left(\\dfrac{1}{X_L} - \\dfrac{1}{X_C}\\right)^2}',
    plain: '1/Z = √((1/R)² + (1/XL − 1/XC)²)',
    symbols: [{ symbol: 'Z', meaning: 'impedantie', unit: 'Ω' }],
  },
  {
    id: 'parallel-phi-z',
    category: 'Parallelschakeling',
    name: 'Fasehoek parallel uit Z',
    latex: '\\sin(\\varphi) = \\dfrac{Z}{X_L} - \\dfrac{Z}{X_C} \\qquad \\cos(\\varphi) = \\dfrac{Z}{R} \\qquad \\mathrm{tg}(\\varphi) = \\dfrac{R}{X_L} - \\dfrac{R}{X_C}',
    plain: 'sin(φ) = Z/XL − Z/XC ; cos(φ) = Z/R ; tg(φ) = R/XL − R/XC',
    symbols: [{ symbol: 'φ', meaning: 'fasehoek', unit: '°' }],
  },
  {
    id: 'series-r',
    category: 'Serieschakeling',
    name: 'Vervangingsweerstand serie',
    latex: 'R_v = R_1 + R_2 + R_3',
    plain: 'Rv = R1 + R2 + R3',
    symbols: [{ symbol: 'Rv', meaning: 'vervangingsweerstand', unit: 'Ω' }],
  },
  {
    id: 'series-l',
    category: 'Serieschakeling',
    name: 'Vervangingsspoel serie',
    latex: 'L_v = L_1 + L_2 + L_3',
    plain: 'Lv = L1 + L2 + L3',
    symbols: [{ symbol: 'Lv', meaning: 'vervangingszelfinductie', unit: 'H' }],
  },
  {
    id: 'series-c',
    category: 'Serieschakeling',
    name: 'Vervangingscondensator serie',
    latex: '\\dfrac{1}{C_v} = \\dfrac{1}{C_1} + \\dfrac{1}{C_2} + \\dfrac{1}{C_3}',
    plain: '1/Cv = 1/C1 + 1/C2 + 1/C3',
    symbols: [{ symbol: 'Cv', meaning: 'vervangingscapaciteit', unit: 'F' }],
  },
  {
    id: 'series-u',
    category: 'Serieschakeling',
    name: 'Spanning in een serie-RLC-kring',
    latex: 'U = \\sqrt{U_R^2 + (U_L - U_C)^2}',
    plain: 'U = √(UR² + (UL − UC)²)',
    symbols: [
      { symbol: 'U', meaning: 'totale spanning', unit: 'V' },
      { symbol: 'UR, UL, UC', meaning: 'deelspanningen', unit: 'V' },
    ],
  },
  {
    id: 'series-phi',
    category: 'Serieschakeling',
    name: 'Fasehoek serie',
    latex: '\\sin(\\varphi) = \\dfrac{U_L - U_C}{U} \\qquad \\cos(\\varphi) = \\dfrac{U_R}{U} \\qquad \\mathrm{tg}(\\varphi) = \\dfrac{U_L - U_C}{U_R}',
    plain: 'sin(φ) = (UL − UC)/U ; cos(φ) = UR/U ; tg(φ) = (UL − UC)/UR',
    symbols: [{ symbol: 'φ', meaning: 'fasehoek tussen U en I', unit: '°' }],
  },
  {
    id: 'series-z',
    category: 'Serieschakeling',
    name: 'Impedantie serie-RLC',
    latex: 'Z = \\sqrt{R^2 + (X_L - X_C)^2}',
    plain: 'Z = √(R² + (XL − XC)²)',
    symbols: [{ symbol: 'Z', meaning: 'impedantie', unit: 'Ω' }],
  },
  {
    id: 'series-phi-z',
    category: 'Serieschakeling',
    name: 'Fasehoek serie uit Z',
    latex: '\\sin(\\varphi) = \\dfrac{X_L - X_C}{Z} \\qquad \\cos(\\varphi) = \\dfrac{R}{Z} \\qquad \\mathrm{tg}(\\varphi) = \\dfrac{X_L - X_C}{R}',
    plain: 'sin(φ) = (XL − XC)/Z ; cos(φ) = R/Z ; tg(φ) = (XL − XC)/R',
    symbols: [{ symbol: 'φ', meaning: 'fasehoek', unit: '°' }],
  },
  {
    id: 'f0',
    category: 'Impedantie',
    name: 'Resonantiefrequentie',
    latex: 'f_0 = \\dfrac{1}{2\\pi \\sqrt{L C}}',
    plain: 'f0 = 1 / (2π √(L C))',
    symbols: [
      { symbol: 'f0', meaning: 'resonantiefrequentie', unit: 'Hz' },
      { symbol: 'L', meaning: 'zelfinductie', unit: 'H' },
      { symbol: 'C', meaning: 'capaciteit', unit: 'F' },
    ],
  },
  {
    id: 'power-s',
    category: 'Vermogen',
    name: 'Schijnbaar vermogen',
    latex: 'S = U \\cdot I = \\sqrt{P^2 + Q^2}',
    plain: 'S = U · I = √(P² + Q²)',
    symbols: [{ symbol: 'S', meaning: 'schijnbaar vermogen', unit: 'VA' }],
  },
  {
    id: 'power-p',
    category: 'Vermogen',
    name: 'Actief vermogen',
    latex: 'P = U \\cdot I \\cdot \\cos(\\varphi)',
    plain: 'P = U · I · cos(φ)',
    symbols: [{ symbol: 'P', meaning: 'actief vermogen', unit: 'W' }],
  },
  {
    id: 'power-q',
    category: 'Vermogen',
    name: 'Reactief vermogen',
    latex: 'Q = U \\cdot I \\cdot \\sin(\\varphi)',
    plain: 'Q = U · I · sin(φ)',
    symbols: [{ symbol: 'Q', meaning: 'reactief vermogen', unit: 'var' }],
  },
  {
    id: 'af',
    category: 'Vermogen',
    name: 'Arbeidsfactor',
    latex: 'AF = \\dfrac{P}{S} = \\cos(\\varphi)',
    plain: 'AF = P/S = cos(φ)',
    symbols: [{ symbol: 'AF', meaning: 'arbeidsfactor', unit: '—' }],
  },
  {
    id: 'pr',
    category: 'Vermogen',
    name: 'Vermogen in een weerstand',
    latex: 'P_R = U_R \\cdot I_R = \\dfrac{U_R^2}{R} = I_R^2 \\cdot R',
    plain: 'PR = UR · IR = UR²/R = IR² · R',
    symbols: [{ symbol: 'PR', meaning: 'actief vermogen', unit: 'W' }],
  },
  {
    id: 'qc',
    category: 'Vermogen',
    name: 'Reactief vermogen van een condensator',
    latex: 'Q_C = -U_C \\cdot I_C = -\\dfrac{U_C^2}{X_C} = -I_C^2 \\cdot X_C',
    plain: 'QC = − UC · IC = − UC²/XC = − IC² · XC',
    symbols: [{ symbol: 'QC', meaning: 'reactief vermogen', unit: 'var' }],
  },
  {
    id: 'ql',
    category: 'Vermogen',
    name: 'Reactief vermogen van een spoel',
    latex: 'Q_L = S_L = U_L \\cdot I_L = \\dfrac{U_L^2}{X_L} = I_L^2 \\cdot X_L',
    plain: 'QL = SL = UL · IL = UL²/XL = IL² · XL',
    symbols: [{ symbol: 'QL', meaning: 'reactief vermogen', unit: 'var' }],
  },
  {
    id: 'current-split',
    category: 'Vermogen',
    name: 'Actieve en reactieve stroom',
    latex: 'I_Q = I \\cdot \\sin(\\varphi) \\qquad I_P = I \\cdot \\cos(\\varphi) \\qquad I^2 = I_P^2 + I_Q^2',
    plain: 'IQ = I · sin(φ) ; IP = I · cos(φ) ; I² = IP² + IQ²',
    symbols: [
      { symbol: 'IP', meaning: 'actieve stroom', unit: 'A' },
      { symbol: 'IQ', meaning: 'reactieve stroom', unit: 'A' },
    ],
  },
  {
    id: 'source-sum',
    category: 'Vermogen',
    name: 'Vermogens van meerdere bronnen of belastingen',
    latex: 'P_{bron} = P_1 + P_2 + P_3 + \\ldots \\qquad Q_{bron} = Q_1 + Q_2 + Q_3 + \\ldots \\qquad S_{bron} = \\sqrt{P_{bron}^2 + Q_{bron}^2}',
    plain: 'Pbron = P1 + P2 + P3 + … ; Qbron = Q1 + Q2 + Q3 + … ; Sbron = √(Pbron² + Qbron²)',
    symbols: [
      { symbol: 'Pbron', meaning: 'totaal actief vermogen', unit: 'W' },
      { symbol: 'Qbron', meaning: 'totaal reactief vermogen', unit: 'var' },
      { symbol: 'Sbron', meaning: 'totaal schijnbaar vermogen', unit: 'VA' },
    ],
  },
  {
    id: 'energy',
    category: 'Vermogen',
    name: 'Arbeid / energie',
    latex: 'W_P = P \\cdot t \\qquad W_Q = Q \\cdot t',
    plain: 'WP = P · t ; WQ = Q · t',
    symbols: [
      { symbol: 'WP', meaning: 'actieve energie', unit: 'J of Wh' },
      { symbol: 'WQ', meaning: 'reactieve energie', unit: 'var·s of varh' },
      { symbol: 't', meaning: 'tijd', unit: 's of h' },
    ],
  },
  {
    id: 'compensation',
    category: 'Vermogen',
    name: 'Condensator voor arbeidsfactorverbetering',
    latex: 'C = \\dfrac{P_Z \\cdot (\\mathrm{tg}\\,\\varphi_1 - \\mathrm{tg}\\,\\varphi_2)}{U^2 \\cdot 2\\pi \\cdot f}',
    plain: 'C = PZ · (tg φ1 − tg φ2) / (U² · 2π · f)',
    symbols: [
      { symbol: 'C', meaning: 'compensatiecapaciteit', unit: 'F' },
      { symbol: 'PZ', meaning: 'actief vermogen van de belasting', unit: 'W' },
      { symbol: 'φ1', meaning: 'fasehoek vóór compensatie', unit: '°' },
      { symbol: 'φ2', meaning: 'gewenste fasehoek', unit: '°' },
    ],
  },
  {
    id: 'star',
    category: 'Driefasennet',
    name: 'Sterschakeling',
    latex: 'U_L = \\sqrt{3} \\cdot U_f \\qquad I_L = I_f',
    plain: 'UL = √3 · Uf ; IL = If',
    symbols: [
      { symbol: 'UL', meaning: 'lijnspanning', unit: 'V' },
      { symbol: 'Uf', meaning: 'fasespanning', unit: 'V' },
      { symbol: 'IL, If', meaning: 'lijn- en fasestroom', unit: 'A' },
    ],
  },
  {
    id: 'delta',
    category: 'Driefasennet',
    name: 'Driehoekschakeling',
    latex: 'U_L = U_f \\qquad I_L = \\sqrt{3} \\cdot I_f',
    plain: 'UL = Uf ; IL = √3 · If',
    symbols: [
      { symbol: 'UL, Uf', meaning: 'lijn- en fasespanning', unit: 'V' },
      { symbol: 'IL, If', meaning: 'lijn- en fasestroom', unit: 'A' },
    ],
    note: 'Geldig bij gelijkmatige belasting.',
  },
  {
    id: 'balanced',
    category: 'Driefasennet',
    name: 'Gelijkmatige belasting',
    latex: '\\overline{Z_1} = \\overline{Z_2} = \\overline{Z_3}',
    plain: 'Z1 = Z2 = Z3',
    symbols: [{ symbol: 'Z1, Z2, Z3', meaning: 'fase-impedanties', unit: 'Ω' }],
  },
  {
    id: 'phase-power',
    category: 'Driefasennet',
    name: 'Vermogen per fase',
    latex: 'S_1 = U_f \\cdot I_{f1} \\qquad P_1 = U_f \\cdot I_{f1} \\cdot \\cos(\\varphi_1) \\qquad Q_1 = U_f \\cdot I_{f1} \\cdot \\sin(\\varphi_1)',
    plain: 'S1 = Uf · If1 ; P1 = Uf · If1 · cos(φ1) ; Q1 = Uf · If1 · sin(φ1)',
    symbols: [
      { symbol: 'S1', meaning: 'schijnbaar vermogen van fase 1', unit: 'VA' },
      { symbol: 'P1', meaning: 'actief vermogen van fase 1', unit: 'W' },
      { symbol: 'Q1', meaning: 'reactief vermogen van fase 1', unit: 'var' },
    ],
  },
  {
    id: 'three-total',
    category: 'Driefasennet',
    name: 'Totaal driefasenvermogen',
    latex: 'S_{tot} = \\sqrt{3} \\cdot U_L \\cdot I_L \\qquad P_{tot} = \\sqrt{3} \\cdot U_L \\cdot I_L \\cdot \\cos(\\varphi) \\qquad Q_{tot} = \\sqrt{3} \\cdot U_L \\cdot I_L \\cdot \\sin(\\varphi)',
    plain: 'Stot = √3 · UL · IL ; Ptot = √3 · UL · IL · cos(φ) ; Qtot = √3 · UL · IL · sin(φ)',
    symbols: [
      { symbol: 'Stot', meaning: 'totaal schijnbaar vermogen', unit: 'VA' },
      { symbol: 'Ptot', meaning: 'totaal actief vermogen', unit: 'W' },
      { symbol: 'Qtot', meaning: 'totaal reactief vermogen', unit: 'var' },
    ],
    note: 'Geldig bij gelijkmatige belasting.',
  },
  {
    id: 'three-af',
    category: 'Driefasennet',
    name: 'Arbeidsfactor driefasen',
    latex: 'AF = \\dfrac{P_{tot}}{S_{tot}}',
    plain: 'AF = Ptot / Stot',
    symbols: [{ symbol: 'AF', meaning: 'arbeidsfactor', unit: '—' }],
  },
  {
    id: 'transformer-k',
    category: 'Transformator',
    name: 'Transformatieverhouding',
    latex: '\\dfrac{I_2}{I_1} = k = \\dfrac{N_1}{N_2} = \\dfrac{U_1}{U_2}',
    plain: 'I2/I1 = k = N1/N2 = U1/U2',
    symbols: [
      { symbol: 'k', meaning: 'transformatieverhouding', unit: '—' },
      { symbol: 'N1, N2', meaning: 'windingstallen', unit: '—' },
      { symbol: 'U1, U2', meaning: 'spanningen', unit: 'V' },
      { symbol: 'I1, I2', meaning: 'stromen', unit: 'A' },
    ],
  },
  {
    id: 'transformer-phase',
    category: 'Transformator',
    name: 'Fasegrootheden van de transformator',
    latex: '\\dfrac{U_{fp}}{U_{fs}} = \\dfrac{I_{fs}}{I_{fp}} = \\dfrac{N_p}{N_s} = k',
    plain: 'Ufp/Ufs = Ifs/Ifp = Np/Ns = k',
    symbols: [
      { symbol: 'Ufp, Ufs', meaning: 'primaire en secundaire fasespanning', unit: 'V' },
      { symbol: 'Ifp, Ifs', meaning: 'primaire en secundaire fasestroom', unit: 'A' },
      { symbol: 'Np, Ns', meaning: 'primaire en secundaire windingen', unit: '—' },
    ],
  },
]

export function searchFormularium(query: string, category?: string): FormulaEntry[] {
  const needle = query.trim().toLowerCase()
  return FORMULARIUM.filter((entry) => {
    if (category && category !== 'Alle' && entry.category !== category) {
      return false
    }
    if (!needle) {
      return true
    }
    const haystack = [
      entry.name,
      entry.plain,
      entry.category,
      entry.note ?? '',
      ...entry.symbols.map((symbol) => `${symbol.symbol} ${symbol.meaning} ${symbol.unit}`),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(needle)
  })
}
