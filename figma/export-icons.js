// Figma Plugin API script: lists the icon components on the Foundations icon board (node 6:2) in order.
// During a sync, compare the result with the names in figma/icons.json. New icons are added to the manifest
// with their source (gravity-ui file name, simple-icons file name, or the exported SVG for custom icons).
const board = await figma.getNodeByIdAsync('6:2');
return board.children.map((c) => ({ name: c.name.replace('Icon/', ''), description: c.description }));
