// Scene coordinates are those of the 1484 × 1060 ink drawing. Pivoted cut-paper cels,
// eyelid curves and hand trajectories are separate from the immobile background plate.
(() => {
  const PI = Math.PI,
    turn = 2 * PI,
    dark = '#110c16',
    paper = '#fff1df',
    gold = '#ffd343';
  const ease = (a, b, t) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const wave = (t, a, b, c, d) => ease(a, b, t) * (1 - ease(c, d, t));
  const paths = {
    head: 'M539 265 Q561 200 602 175 Q672 77 788 142 Q849 151 880 224 Q905 193 951 193 L946 200 Q978 189 985 237 L978 230 Q1002 273 961 320 L954 320 970 334 963 332 984 350 975 347 1001 363 992 364 1012 372 1003 376 1026 385 1005 405 1017 411 995 426 1000 428 978 455 981 458 954 480 957 483 941 488 950 493 922 504 928 508 901 519 906 522 881 533 882 539 843 551 849 555 800 562 795 565 773 562 759 569 747 566 740 571 724 568 705 577 664 562 650 564 614 557 583 553 560 547 570 543 521 534 526 531 497 524 510 520 474 514 484 509 447 496 467 486 445 481 464 470 442 463 465 448 439 429 464 429 457 422 494 415 480 410 499 403 Q451 376 446 319 L451 322 Q439 284 476 268 L466 265 486 256 477 251 Q495 246 512 254 L507 248Z',
    tail: 'M560 819 Q469 836 403 784 L412 784 Q353 757 357 651 L362 658 Q370 576 427 555 Q482 522 534 581 L561 629 580 712 603 814Z',
    body: 'M570 564 L622 551 744 599 814 557 864 552 878 578 847 684 975 685 1003 738 1034 795 1050 814 Q1011 832 959 834 L798 820 746 841 590 819 555 808 564 799 550 786 555 780 545 761 553 751 542 719 534 681 535 656 Q541 603 570 564Z',
    lap: 'M762 685 L821 674 864 577 Q870 564 889 565 L1080 546 Q1105 548 1096 578 L1032 716 960 728 909 744 793 756 720 726Z',
    feet: 'M584 711 L639 704 688 713 729 741 Q756 715 784 743 L795 762 874 742 908 743 Q953 674 1004 698 Q1045 720 1021 784 Q995 855 916 831 L895 819 885 830 857 816 848 823 827 816 817 823 792 817 770 824 Q717 891 648 837 Q574 837 556 775 L563 775 553 760 560 758 558 748 564 745 562 735Z',
    mug: 'M609 637 Q626 615 647 617 Q644 604 660 604 Q657 585 710 586 Q770 586 765 611 L761 696 Q759 711 721 712 Q685 712 659 701 Q633 706 615 689 Q596 675 609 637Z',
    arm: 'M579 578 L599 600 646 617 619 690 Q573 747 535 687 L541 685 531 679 538 673 531 668 540 653 Q540 609 579 578Z',
  };
  const cut = Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, new Path2D(v)]));
  function shape(c, d, fill, line, width = 5) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function oval(c, x, y, w, h, color, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, turn);
    c.fill();
  }
  function pivot(c, x, y, theta, dx = 0, dy = 0) {
    c.translate(x + dx, y + dy);
    c.rotate(theta);
    c.translate(-x, -y);
  }
  function fur(c, x, y, w, h, color) {
    oval(c, x, y, w, h, color);
    for (let j = 0; j < 80; j++) {
      const a = j * 2.4,
        k = Math.sqrt((j % 23) / 25);
      oval(
        c,
        x + Math.cos(a) * k * w,
        y + Math.sin(a) * k * h,
        1 + (j % 3) * 0.25,
        1 + (j % 2),
        j % 2 ? '#210d1c66' : '#ffdfc577',
      );
    }
    for (let i = 1; i <= 56; i++) {
      let u = Math.sqrt((i % 13) / 14),
        a = i * 2.399,
        px = x + Math.cos(a) * u * w,
        py = y + Math.sin(a) * u * h;
      c.strokeStyle = i % 4 === 0 ? '#573c3d' : '#38212977';
      c.lineWidth = (i % 3) + 1;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px + 2 + (i % 4), py + (i % 5) * 2 + 1);
      c.stroke();
    }
  }
  function eye(c, x, y, w, angle, open, wide, gaze) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    // The upper lid is redrawn over the eye socket. The pupil is masked by the lid, not squashed.
    const h = w * 0.79,
      bottom = w * 0.6,
      top = bottom - (0.74 * open + wide * 0.68) * w;
    oval(c, 0, 0, w + 8, h + 7, '#1c1214');
    const pupil = new Path2D();
    pupil.moveTo(-w, top);
    pupil.quadraticCurveTo(0, top - 8 - wide * 22, w, top);
    pupil.bezierCurveTo(0.82 * w, bottom + 0.22 * w, -0.82 * w, bottom + 0.22 * w, -w, top);
    if (open + wide > 0.022) {
      c.save();
      c.beginPath();
      c.ellipse(0, 0, w, h, 0, 0, turn);
      c.clip();
      c.clip(pupil);
      c.fillStyle = paper;
      c.fillRect(-w, -h, w * 2, h * 2);
      const xx = (0.18 + gaze * 0.24) * w,
        yy = (-0.13 + wide * 0.05) * w;
      oval(c, xx, yy, 18 - wide * 4, 20 - wide * 4, '#0c0a12');
      if (wide > 0.18) oval(c, xx - 4, yy - 4, 5, 5, white);
      c.restore();
    }
    if (open < 0.42) {
      c.globalAlpha = 1 - open / 0.42;
      shape(c, 'M-44 16Q-4 47 43 17', null, '#d3ad96', 6);
    } else {
      shape(
        c,
        'M' + (-w - 3) + ' ' + top + ' Q0 ' + (top - 9 - wide * 25) + ' ' + (w + 3) + ' ' + top,
        null,
        '#0c080b',
        7,
      );
    }
    c.restore();
  }
  const white = '#fff9ee';
  function steam(c, t, x, y, opacity) {
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 2; i++) {
      const age = (t * 0.75 + i * 0.5) % 1,
        s = Math.sin(age * turn),
        a = age * 90;
      c.save();
      c.globalAlpha = 0.87 * opacity * Math.sin(PI * age);
      c.translate(6 + s * 16, -a);
      c.rotate(0.16 * s);
      shape(c, 'M-13 0 Q-25 -21 1 -35 Q17 -46 2 -63 Q39 -53 15 -28 Q-3 -15 4 0Z', white, dark, 4);
      c.restore();
    }
    c.restore();
  }
  function burst(c, x, y, s, r, color) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    const p = new Path2D();
    for (let i = 0; i < 8; i++) {
      let a = (PI * i) / 4,
        d = i % 2 === 0 ? s : s * 0.25;
      p.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    p.closePath();
    shape(c, p, color);
    c.restore();
  }
  // The lighting pass uses the plate's window colours as a stencil. The stars, sky and moon stay lit.
  let panes = null;
  function makePanes(plate) {
    const source = document.createElement('canvas');
    source.width = 1484;
    source.height = 1060;
    const ray = source.getContext('2d');
    ray.drawImage(plate, 0, 0, 1484, 1060);
    const data = ray.getImageData(0, 0, 1484, 796).data;
    const sets = Array.from({ length: 14 }, () => new Path2D());
    for (let y = 125; y < 790; y += 2) {
      let x = 0;
      function lit(j) {
        const k = (y * 1484 + j) * 4;
        return (
          j < 1484 &&
          (j < 176 || j > 1294 || (y > 460 && Math.hypot(j - 730, (y - 274) * 1.193) > 365)) &&
          data[k] > 145 &&
          data[k + 1] > 98 &&
          data[k + 2] < 130
        );
      }
      while (x < 1484) {
        if (!lit(x)) {
          x++;
          continue;
        }
        const start = x;
        while (lit(x)) x++;
        const b = Math.floor(start / 113),
          level = Math.floor(y / 47);
        sets[(b * 5 + level * 3) % 14].rect(start - 0.6, y - 0.8, x - start + 1, 3);
      }
    }
    source.width = 0;
    return sets;
  }
  window.HYnight = function (c, plate, t) {
    c.drawImage(plate, 0, 0, 1484, 1060);
    c.save();
    const darken = wave(t, 0.7, 5.35, 6, 7.97);
    if (!panes) panes = makePanes(plate);
    c.fillStyle = '#130f32';
    if (darken > 0)
      for (let i = 0; i < panes.length; i++) {
        const u = ease(i * 0.061, i * 0.061 + 0.16, darken);
        if (u) {
          c.globalAlpha = 0.96 * u;
          c.fill(panes[i]);
        }
      }
    c.restore();
    for (const [i, [x, y]] of [
      [237, 82],
      [1091, 66],
      [1179, 360],
      [363, 199],
      [283, 358],
      [1251, 136],
      [202, 193],
      [1135, 248],
    ].entries()) {
      const a = (Math.sin((t * PI * ((i % 3) + 2)) / 2 + i * 8) + 1) * 0.5;
      burst(c, x, y, 4 + a * a * (i < 4 ? 28 : 10), a * 0.23, i % 2 ? paper : gold);
    }
    const a = wave(t, 0.6, 0.9, 1.33, 1.5);
    if (a > 0) {
      const u = ease(0.6, 1.5, t),
        x = 1302 - u * 240,
        y = 52 + u * 155;
      c.save();
      c.globalAlpha = a;
      c.translate(x, y);
      shape(c, 'M-4 2L173 -111 4 6Z', gold);
      oval(c, 0, 0, 7, 7, white);
      c.restore();
    }
    oval(c, 702, 813, 365, 31, '#0b071fe0');
    oval(c, 750, 820, 282, 25, '#0c0413');
  };
  window.HYactors.LATE = function (c, img, t) {
    const phase = (t * PI) / 4;
    const sip = wave(t, 1.43, 2.18, 2.68, 3.34);
    const sleep = wave(t, 3.28, 4.58, 5.58, 5.76);
    const jump = wave(t, 5.57, 5.79, 5.795, 6.11);
    const after = wave(t, 6.03, 6.13, 6.14, 6.48);
    const wide = wave(t, 5.57, 5.76, 6.28, 6.71);
    const blink = (k, len) => wave(t, k, k + len * 0.44, k + len * 0.57, k + len);
    const lids =
      1 -
      Math.max(
        blink(0.67, 0.24),
        blink(2.04, 0.61),
        blink(3.28, 0.45),
        blink(6.62, 0.23),
        ease(3.75, 4.36, t) * (1 - ease(5.55, 5.67, t)),
      );
    const nod = wave(t, 3.34, 3.74, 3.81, 4.08) * 0.63 + wave(t, 4.04, 4.74, 5.55, 5.73);
    const taps = (1 - sip) * (1 - sleep) * (1 - wide) * Math.pow(Math.sin(phase * 42), 2);
    function cel(name, w = 6) {
      c.save();
      c.clip(cut[name]);
      c.drawImage(img, 0, 0, 1484, 1060);
      c.restore();
      if (w) shape(c, cut[name], null, '#080611', w);
    }
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.save();
    pivot(c, 560, 799, (-0.055 + 0.113 * Math.sin(phase * 4)) * (1 - sleep) - jump * 0.144);
    cel('tail', 11);
    c.restore();
    // Torso and the fur occluded by the mug, sleeve and laptop in the resting pose.
    cel('body', 7);
    oval(c, 700, 622, 159, 110, '#100b0d');
    fur(c, 704, 623, 156, 107, '#a77f70');
    fur(c, 713, 570, 142, 62, '#a77f70');
    // Near arm, balanced against the rising cup. The far paw makes contact with the keyboard.

    c.save();
    pivot(c, 818, 591, -0.05 * taps, -3 * taps, -12 * taps - 12 * jump);
    const hand =
      'M844 609Q819 616 800 636 Q780 638 774 660 Q765 682 784 686 Q795 695 806 686 Q814 697 823 680 L855 638Z';
    shape(c, hand, '#674238', dark, 8);
    shape(c, 'M783 683L788 666M806 685L806 665', null, dark, 5);
    c.restore();
    cel('lap', 7);
    cel('feet', 5);
    // Screen reflection and a little power light.
    c.save();
    c.clip(new Path2D('M873 576L1088 557 1026 705 937 693 909 727 811 741Z'));
    const shine = wave(t, 5.54, 5.74, 5.78, 6.15);
    c.globalAlpha = 0.49 * shine;
    c.fillStyle = '#98eeff';
    c.fillRect(810, 555, 304, 195);
    c.restore();
    oval(c, 946, 635, 9 + shine * 4, 9 + shine * 4, shine > 0.3 ? white : '#e6faff');
    if (taps > 0.68) {
      shape(c, 'M799 631l-4 -11 m14 9l4 -15', null, gold, 4);
    }
    // The neck is the fulcrum. The eyes lead the head when the notification arrives.
    c.save();
    pivot(
      c,
      729,
      544,
      nod * 0.175 - 0.094 * jump + 0.025 * after + 0.016 * Math.sin(phase * 3) + 0.045 * sip,
      nod * 25 - 12 * sip - 12 * jump,
      5 * Math.sin(phase * 3) + nod * 66 + 7 * sip - 55 * jump + 12 * after,
    );
    cel('head', 7);
    shape(
      c,
      'M698 555L726 529L739 524L756 515L753 532L745 553L737 560L728 555L725 564L719 559L711 567Z',
      '#ffe6cf',
    );
    const gaze = -0.65 * sip + wide + 0.16 * Math.sin(phase * 4);
    eye(c, 727, 437, 61, -0.1, lids, wide, gaze);
    eye(c, 901, 426, 49, -0.085, lids, wide, gaze);
    if (wide > 0.07) {
      c.save();
      c.globalAlpha = wide;
      oval(c, 838, 525, 12, 16, dark);
      shape(c, 'M669 372Q721 346 771 350 M854 352Q898 326 945 345', null, dark, 8);
      c.restore();
    }
    c.restore();
    // Drive the wrist along a curved reach, then roll the rim onto the mouth.
    const reach = 110 * sip,
      lift = -75 * sip - 19 * Math.sin(sip * PI) - 13 * jump + 3 * Math.sin(phase * 2);
    c.save();
    {
      const ex = 637 + reach,
        ey = 653 + lift;
      c.save();
      c.translate(581, 634);
      c.rotate(Math.atan2(ey - 634, ex - 581));
      c.translate(Math.hypot(ex - 581, ey - 634) / 2, 0);
      const l = Math.hypot(ex - 581, ey - 634) / 2;
      oval(c, 0, 0, l + 50, 58, dark);
      fur(c, 0, 0, l + 42, 50, '#ae8477');
      c.restore();
    }
    pivot(c, 712, 604, 0.24 * sip - 0.09 * jump, reach, lift);
    cel('mug', 5);
    steam(c, t, 717, 596, (1 - sip) * 0.94);
    c.restore();
    if (sleep > 0.01) {
      for (let i = 0; i < 3; i++) {
        const a = ((t - 3.1) * 0.74 + i / 3) % 1;
        c.save();
        c.globalAlpha = sleep * (0.32 + 0.68 * Math.sin(a * PI));
        c.translate(1017 + a * 167, 423 - a * 214);
        c.rotate(-0.22 + a * 0.45);
        c.font = 43 + 46 * a + 'px D,sans-serif';
        c.lineWidth = 9;
        c.strokeStyle = dark;
        c.strokeText('Z', 0, 0);
        c.fillStyle = white;
        c.fillText('Z', 0, 0);
        c.restore();
      }
    }
    if (wide > 0.1) {
      c.save();
      c.globalAlpha = wide;
      shape(c, 'M450 264L337 210M472 218L416 123M438 317L353 307', null, dark, 24);
      shape(c, 'M450 264L337 210M472 218L416 123M438 317L353 307', null, gold, 12);
      c.restore();
    }
    c.restore();
  };
})();
