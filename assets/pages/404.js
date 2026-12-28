// Old Wix addresses not covered by a redirect page: send them somewhere useful.
(function () {
  var p = location.pathname;
  if (/^\/(product-page|category)\//.test(p)) location.replace("/collection.html");
  else if (/^\/(event-details|service-page|booking-calendar)\//.test(p)) location.replace("/");
})();
