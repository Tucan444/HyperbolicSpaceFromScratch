/**
 * HyperSeries Master Slide Manifest (shared/slides.js)
 * Single source of truth for all 70 slides across Part 0, Part 1, and Part 2.
 */
(function () {
  const SLIDES = [
    // === PART 0: INTRODUCTION & OVERVIEW (8 slides) ===
    { folder: 'part0_intro', file: 'opening.html', chapter: 'Part 0', chapterName: 'Introduction & Overview', title: 'Overview', importance: 5, take: '0.1' },
    { folder: 'part0_intro', file: 'viz1_why_care.html', chapter: 'Part 0', chapterName: 'Introduction & Overview', title: 'Why Care?', importance: 4, take: '0.1' },
    { folder: 'part0_intro', file: 'viz2_who_am_i.html', chapter: 'Part 0', chapterName: 'Introduction & Overview', title: 'Who Am I?', importance: 3, take: '0.1' },
    { folder: 'part0_intro', file: 'viz3_dimensions.html', chapter: 'Part 0', chapterName: 'Introduction & Overview', title: 'Dimensions', importance: 4, take: '0.2' },
    { folder: 'part0_intro', file: 'viz4_math_representation.html', chapter: 'Part 0', chapterName: 'Introduction & Overview', title: 'Mathematical Representation', importance: 5, take: '0.2' },
    { folder: 'part0_intro', file: 'viz5_mental_models.html', chapter: 'Part 0', chapterName: 'Introduction & Overview', title: 'Mental Models', importance: 5, take: '0.2' },
    { folder: 'part0_intro', file: 'ai_disclosure.html', chapter: 'Part 0', chapterName: 'Introduction & Overview', title: 'AI Disclosure', importance: 3, take: '0.2' },
    { folder: 'part0_intro', file: 'viz6_table_of_contents.html', chapter: 'Part 0', chapterName: 'Introduction & Overview', title: 'Table of Contents', importance: 4, take: '0.2' },

    // === PART 1: FOUNDATIONS — 1D HYPERBOLIC GEOMETRY (22 slides) ===
    { folder: 'part1_h1', file: 'opening.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Opening: Hyperbolas (ℍ¹)', importance: 5, take: '1.1' },
    { folder: 'part1_h1', file: 'viz00.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Circle & Hyperbolic Sheets', importance: 4, take: '1.1' },
    { folder: 'part1_h1', file: 'viz0_conic_sections.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: '3D Conic Sections', importance: 4, take: '1.1' },
    { folder: 'part1_h1', file: 'viz1_projective_space.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Projective Space & Infinity', importance: 4, take: '1.1' },
    { folder: 'part1_h1', file: 'viz2_xy_rectangles.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Constant Area Rectangles', importance: 4, take: '1.1' },
    { folder: 'part1_h1', file: 'viz3_sign_morph.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Sign Morph', importance: 4, take: '1.1' },
    { folder: 'part1_h1', file: 'viz4_triangle_trace.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Triangle & Hyperbolic Tracing', importance: 4, take: '1.1' },
    { folder: 'part1_h1', file: 'viz5_hyperbolic_trig.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Hyperbolic Trig', importance: 5, take: '1.2' },
    { folder: 'part1_h1', file: 'viz6_tan_tanh.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Tan vs Tanh', importance: 5, take: '1.2' },
    { folder: 'part1_h1', file: 'viz7_hyperbolic_angles.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Hyperbolic Angles & Rapidity', importance: 5, take: '1.2' },
    { folder: 'part1_h1', file: 'viz8_matrices.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Rotation Matrices & Boosts', importance: 5, take: '1.2' },
    { folder: 'part1_h1', file: 'viz9_norm_length.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Hyperbolic Norm & Interval', importance: 4, take: '1.2' },
    { folder: 'part1_h1', file: 'viz10_normalization.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Hyperbolic Normalization', importance: 3, take: '1.2' },
    { folder: 'part1_h1', file: 'viz11_dot_determinant.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Dot Product & Determinant', importance: 5, take: '1.3' },
    { folder: 'part1_h1', file: 'viz12_inverse_atanh2.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Inverse Functions & atanh2', importance: 4, take: '1.3' },
    { folder: 'part1_h1', file: 'viz13_other_equations.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Other Hyperbolic Equations', importance: 2, take: '1.3' },
    { folder: 'part1_h1', file: 'viz14_polar_coordinates.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Hyperbolic Polar Coordinates', importance: 2, take: '1.3' },
    { folder: 'part1_h1', file: 'viz15_projections.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Hyperbolic Projections & Models', importance: 3, take: '1.4' },
    { folder: 'part1_h1', file: 'viz16_hyperbolic_growth.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Hyperbolic Growth vs Exponential', importance: 1, take: '1.5' },
    { folder: 'part1_h1', file: 'viz17_tangent_normal.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Tangent & Normal Vectors', importance: 2, take: '1.5' },
    { folder: 'part1_h1', file: 'viz18_derivative_cycle.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Hyperbolic Derivative Cycle', importance: 2, take: '1.5' },
    { folder: 'bonus', file: 'viz19_optical_reflection.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Hyperbolic Optical Reflection', importance: 2, take: '1.5' },

    // === PART 1.6: SPLIT-COMPLEX EXPLORER ===
    { folder: 'part1_split_complex', file: 'index.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Split-Complex Explorer', importance: 4, take: '1.6' }
  ];

  // Attach stable id and per-chapter indices
  const chapterCounts = {};
  SLIDES.forEach(s => {
    chapterCounts[s.chapter] = (chapterCounts[s.chapter] || 0) + 1;
  });
  const chapterIdx = {};
  SLIDES.forEach((s, globalIndex) => {
    chapterIdx[s.chapter] = (chapterIdx[s.chapter] || 0) + 1;
    s.id = `${s.folder}/${s.file}`;
    s.globalIndex = globalIndex;
    s.chapterIndex = chapterIdx[s.chapter];
    s.chapterTotal = chapterCounts[s.chapter];
  });

  window.HYPER_SLIDES = SLIDES;
})();
