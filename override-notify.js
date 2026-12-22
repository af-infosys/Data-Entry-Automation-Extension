// override-notify.js
(function () {
  console.log("✅ notifyYes override injected via external script.");
  window.notifyYes = function () {
    $("#myModel").modal("hide");

    function GetParameterValues(param) {
      var url = window.location.href
        .slice(window.location.href.indexOf("?") + 1)
        .split("&");
      for (var i = 0; i < url.length; i++) {
        var urlparam = url[i].split("=");
        if (urlparam[0] == param) {
          return urlparam[1];
        }
      }
    }

    var NID = document.getElementById("ctl00_ContentPlaceHolder1_HFNID").value;
    $.ajax({
      url: "MilkatMaster.asmx/DeleteMilkatMaster",
      data: "{'Query':'D', 'NID':'" + NID + "'}",
      dataType: "json",
      type: "POST",
      contentType: "application/json; charset=utf-8",
      success: function (data) {
        console.log("🗑️ Deleted Milkat ID:", NID, "→", data.d.Msg);
        // location.href = "ListMasterMilkatPV.aspx";
      },
    });
  };
})();
