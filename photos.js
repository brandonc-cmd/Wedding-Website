// THE LANDING PHOTOS, in the order they appear.
// To add one: put the JPG in the images folder, then copy a line and change the name.
// To remove one: delete its line. With only one photo listed, nothing rotates.
// focus is the part that stays in view: across, then down. "50% 20%" shows more of the top.
const PHOTOS = [
  { file: "images/us.jpg",     focus: "50% 30%" },
  { file: "images/photo2.jpg", focus: "50% 30%" },
  { file: "images/photo3.jpg", focus: "50% 40%" },
  { file: "images/photo4.jpg", focus: "60% 70%" },
];
const SECONDS_PER_PHOTO = 10;
