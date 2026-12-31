/* Temporary New Year greeting. Hidden in the page by default and shown only until
   the end of 7 January 2027, Dubai time. After that, delete this file, new-year.css
   and the #new-year section in index.html. */
(function () {
  var band = document.getElementById('new-year');
  var ends = Date.parse('2027-01-08T00:00:00+04:00');
  if (band && Date.now() < ends) band.hidden = false;
})();
