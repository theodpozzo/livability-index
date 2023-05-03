/* eslint-disable prettier/prettier */
/* eslint-disable no-console */
/* eslint-disable no-undef */

// If any layer is clicked (apart from the +)
$(function () {
  const inputs = $('.layer:not(.flat)')
  document.cookie = `index=0`;
  const paras = $('.layers-box').find('p');
  inputs.click(function () {
    const t = $(this),
      ind = t.index(),
      matchedPara = paras.eq(ind);
    document.cookie = `index=${ind}`;
    t.add(matchedPara).addClass('active');
    inputs.not(t).add(paras.not(matchedPara)).removeClass('active');
  });
});

// If the + button layer is clicked
$(function () {
  const input = $('.flat')
  input.click(function () {
    const selected = $(this);
    selected.toggleClass('changed');
  });
});

// If a month is clicked in the timeline bar
$(function () {
  const inputs = $('.month');
  const paras = $('.timeline-bar').find('p');
  inputs.click(function () {
    const t = $(this),
      ind = t.index(),
      matchedPara = paras.eq(ind);
    t.add(matchedPara).addClass('active');
    inputs.not(t).add(paras.not(matchedPara)).removeClass('active');
  });
});