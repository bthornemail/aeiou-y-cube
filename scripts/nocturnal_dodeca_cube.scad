// Parametric Nocturnal Sighting Polyhedron (Cube or 12-Face Dodecahedron)
// Usage:
//   openscad -D 'mode="dodecahedron"' -D 'N=3' -D 'iso="A"' -o /tmp/nocturnal.stl scripts/nocturnal_dodeca_cube.scad
//   openscad -D 'mode="cube"' -D 'N=4' -D 'iso="B"' -o /tmp/cube_sight.stl scripts/nocturnal_dodeca_cube.scad

mode = "dodecahedron"; // "dodecahedron" (12 faces) or "cube" (6 faces)
N    = 3;              // 1..64 selector
iso  = "A";            // "A" (1.0), "C" (2^(1/4)), "B" (sqrt(2))

iso_scale = (iso == "B") ? sqrt(2) : (iso == "C") ? pow(2, 0.25) : 1.0;
outer_r   = 28 * iso_scale;
wall_t    = 3.2;
phi       = (1 + sqrt(5)) / 2;

// 12 outward face normals of a regular dodecahedron
dodeca_normals = [
  [ 0,  1,  phi], [ 0, -1,  phi], [ 0,  1, -phi], [ 0, -1, -phi],
  [ 1,  phi,  0], [-1,  phi,  0], [ 1, -phi,  0], [-1, -phi,  0],
  [ phi,  0,  1], [-phi,  0,  1], [ phi,  0, -1], [-phi,  0, -1]
];

module orient_to(v) {
  n = v / norm(v);
  axis = cross([0, 0, 1], n);
  ang = acos(max(-1, min(1, n[2])));
  if (norm(axis) < 1e-6) {
    if (n[2] < 0) rotate([180, 0, 0]) children();
    else children();
  } else {
    rotate(a = ang, v = axis) children();
  }
}

module dodeca_shell(r) {
  intersection_for(v = dodeca_normals) {
    orient_to(v) translate([0, 0, -r * 2]) cube([r * 4, r * 4, r * 3], center = false);
  }
}

module nocturnal_dodecahedron() {
  clamped_n = max(1, min(64, N));
  difference() {
    dodeca_shell(outer_r);
    dodeca_shell(outer_r - wall_t);
    for (i = [0 : 11]) {
      // Graded aperture radii driven by face index (0..11) and N (1..64)
      oct_slot = (i + clamped_n) % 8;
      hole_r = (2.2 + oct_slot * 0.65) * iso_scale;
      orient_to(dodeca_normals[i])
        translate([0, 0, outer_r * 0.5])
          cylinder(h = outer_r * 1.4, r = hole_r, $fn = 36);
    }
  }
}

module punched_cube() {
  clamped_n = max(1, min(64, N));
  side = 42 * iso_scale;
  hole_r = max(0.8, min(3.5, (side * 0.28) / max(2, min(8, clamped_n))));
  difference() {
    cube([side, side, side], center = true);
    cube([side - wall_t * 2, side - wall_t * 2, side - wall_t * 2], center = true);
    for (axis = [[0, 0, 0], [90, 0, 0], [0, 90, 0]]) {
      rotate(axis)
        cylinder(h = side + 4, r = hole_r, center = true, $fn = 24);
    }
  }
}

if (mode == "cube") {
  punched_cube();
} else {
  nocturnal_dodecahedron();
}
