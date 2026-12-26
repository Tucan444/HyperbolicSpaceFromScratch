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
    { folder: 'part1_split_complex', file: 'index.html', chapter: 'ℍ¹', chapterName: 'Part 1: Foundations (ℍ¹)', title: 'Split-Complex Explorer', importance: 4, take: '1.6' },

    // === PART 2: THE HYPERBOLIC PLANE — H² (40 slides) ===
    { folder: 'part2_h2', file: 'opening.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Opening: Hyperbolic Plane (ℍ²)', importance: 5, take: '2.1' },
    { folder: 'part2_h2', file: 'viz1_sign_morph_3d.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Sphere to Hyperboloid Morph', importance: 4, take: '2.1' },
    { folder: 'part2_h2', file: 'viz2_projective_sphere.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Projective Quadric at Infinity', importance: 4, take: '2.1' },
    { folder: 'part2_h2', file: 'viz3_revolution_surface.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Surface of Revolution', importance: 4, take: '2.1' },
    { folder: 'part2_h2', file: 'viz4_xy_vs_xyz.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'xy=1 vs xyz=1', importance: 4, take: '2.1' },
    { folder: 'part2_h2', file: 'viz5_geodesic_hyperbola.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Straight Lines are Hyperbolas', importance: 5, take: '2.2' },
    { folder: 'part2_h2', file: 'viz6_hyperbolic_norm.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Hyperbolic Norm & Magnitude', importance: 3, take: '2.2' },
    { folder: 'part2_h2', file: 'viz7_dot_product.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Dot Product & Distance', importance: 3, take: '2.2' },
    { folder: 'part2_h2', file: 'viz8_plane_rotations.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Plane Rotations & Fields', importance: 5, take: '2.3' },
    { folder: 'part2_h2', file: 'viz9_coordinate_systems.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Hyperbolic Coordinate Systems', importance: 4, take: '2.3' },
    { folder: 'part2_h2', file: 'viz10_atob_target.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Target Transform: AtoB', importance: 4, take: '2.3' },
    { folder: 'part2_h2', file: 'viz11_plane_rotations_matrices.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Plane Rotation Matrices', importance: 4, take: '2.3' },
    { folder: 'part2_h2', file: 'viz12_point_to_origin.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Point to Origin', importance: 4, take: '2.3' },
    { folder: 'part2_h2', file: 'viz13_atob_construction.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Constructing AtoB', importance: 4, take: '2.3' },
    { folder: 'part2_h2', file: 'viz14_projections.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Projections & {7,3} Tiling', importance: 4, take: '2.4' },
    { folder: 'part2_h2', file: 'viz15_lines.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Geodesic Lines', importance: 4, take: '2.4b' },
    { folder: 'part2_h2', file: 'viz16_curvature_1d.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: '1D Curvature', importance: 3, take: '2.5' },
    { folder: 'part2_h2', file: 'viz17_curvature_2d.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: '2D Curvature', importance: 3, take: '2.5' },
    { folder: 'part2_h2', file: 'viz18_curves_in_spaces.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Flat & Spherical Curves', importance: 4, take: '2.5' },
    { folder: 'part2_h2', file: 'viz19_curves.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Hyperbolic Curves', importance: 4, take: '2.5' },
    { folder: 'part2_h2', file: 'viz19b_horocycle_matrix.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Horocycle Matrix', importance: 2, take: '2.5' },
    { folder: 'part2_h2', file: 'viz20_circles.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Hyperbolic Circles', importance: 3, take: '2.6' },
    { folder: 'part2_h2', file: 'viz21_statistics.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Mean, Variance & STD', importance: 3, take: '2.6' },
    { folder: 'part2_h2', file: 'viz21b_interpolation.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'NLerp vs SLerp', importance: 3, take: '2.6' },
    { folder: 'part2_h2', file: 'viz22_triangles.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Hyperbolic Triangles', importance: 3, take: '2.6' },
    { folder: 'part2_h2', file: 'viz23_tessellation_euclidean.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Euclidean Tilings', importance: 5, take: '2.7' },
    { folder: 'part2_h2', file: 'viz24_tessellation_spherical.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Spherical Tilings', importance: 5, take: '2.7' },
    { folder: 'part2_h2', file: 'viz25_tessellation_hyperbolic.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Hyperbolic Tilings', importance: 5, take: '2.7' },
    { folder: 'part2_h2', file: 'viz26_tessellation_grid.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Tessellation Phase Grid', importance: 5, take: '2.7' },
    { folder: 'part2_h2', file: 'viz27_schlafli_triangle.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Schläfli Triangle', importance: 3, take: '2.7' },
    { folder: 'part2_h2', file: 'viz28_space_lookup.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Space Lookup', importance: 2, take: '2.8' },
    { folder: 'part2_h2', file: 'viz29_horocycle_tiling.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Horocycle Tilings', importance: 1, take: '2.8' },
    { folder: 'part2_h2', file: 'viz29b_tiling_generation.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Generating Tilings', importance: 4, take: '2.8b' },
    { folder: 'part2_h2', file: 'viz29c_grts.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'GRTS Tree', importance: 3, take: '2.8b' },
    { folder: 'part2_h2', file: 'viz30_tangent_space.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Tangent Space & Normals', importance: 2, take: '2.9' },
    { folder: 'part2_h2', file: 'viz31_holonomy.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Holonomy & Transport', importance: 2, take: '2.9' },
    { folder: 'part2_h2', file: 'viz32_gyrovectors.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Gyrovectors', importance: 1, take: '2.9' },
    { folder: 'part2_h2', file: 'viz32b_split_quaternions_tables.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Split Quaternion Tables', importance: 1, take: '2.11' },
    { folder: 'part2_h2', file: 'viz32c_split_quaternions_param.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Parametrizing (Split) Quaternions', importance: 1, take: '2.11' },
    { folder: 'part2_h2', file: 'viz32d_exponentials.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: '(Split) Quaternion Exponentials', importance: 1, take: '2.11' },
    { folder: 'part2_h2', file: 'viz33_number_imprecision.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Number Imprecision', importance: 4, take: '2.12' },
    { folder: 'part2_h2', file: 'viz33b_local_anchors.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Local Anchors', importance: 3, take: '2.12' },
    { folder: 'part2_h2', file: 'viz33c_grts_infinite_world.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Lazy GRTS World Walker', importance: 3, take: '2.12' },
    { folder: 'part2_h2', file: 'viz33d_binary_tiling_anchors.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'H2Lookup Lazy Walker', importance: 2, take: '2.12' },
    { folder: 'part2_h2', file: 'viz33e_horocyclic_tiling_anchors.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Horocyclic Lazy Walker', importance: 2, take: '2.12' },
    { folder: 'part2_h2', file: 'viz34_higher_spaces_and_worlds.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Higher Spaces', importance: 3, take: '2.13' },
    { folder: 'part2_h2', file: 'ending.html', chapter: 'ℍ²', chapterName: 'Part 2: Hyperbolic Plane (ℍ²)', title: 'Beyond the Horizon', importance: 5, take: '2.13' }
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
