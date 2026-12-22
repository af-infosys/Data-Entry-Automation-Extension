// override-notify-reciept.js
(function () {
  console.log("✅ calcTax override injected via external script.");

  window.calcTax = () => {
    var ID = GetParameterValues("ID");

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

    if (ID == undefined) {
      var confirm_value1 = document.createElement("INPUT");
      confirm_value1.type = "hidden";
      confirm_value1.name = "confirm_value";

      var GdRow = $("#ctl00_ContentPlaceHolder1_GVTax tr").length;
      var grid = document.getElementById("ctl00_ContentPlaceHolder1_GVTax");
      var inputs = grid.getElementsByTagName("input");

      var cols;
      var totalcols = 0;
      //var SocietyID = DXSociety.GetValue();
      var SocietyID = $("#ctl00_ContentPlaceHolder1_HFnSocietyID").val();

      $.ajax({
        type: "POST",
        url: "MilkatMaster.asmx/CalculateTax",
        //data: "{'NID':'" + ID + "','SocietyID':'" + document.getElementById("ctl00_ContentPlaceHolder1_DDLNSocietyId").value + "','PropertyType':'" + document.getElementById("ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding").value + "','PropertyValue':'" + document.getElementById("ctl00_ContentPlaceHolder1_TxtNHouseValue").value + "','PropertyArea':'" + document.getElementById("ctl00_ContentPlaceHolder1_TxtnHouseArea").value + "','WaterConn':'" + document.getElementById("ctl00_ContentPlaceHolder1_DDLnPipeLineID").value + "'}",
        data:
          "{'NID':'" +
          ID +
          "','SocietyID':'" +
          SocietyID +
          "','PropertyType':'" +
          document.getElementById(
            "ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding"
          ).value +
          "','PropertyValue':'" +
          document.getElementById("ctl00_ContentPlaceHolder1_TxtNHouseValue")
            .value +
          "','PropertyArea':'" +
          document.getElementById("ctl00_ContentPlaceHolder1_TxtnHouseArea")
            .value +
          "','WaterConn':'" +
          document.getElementById("ctl00_ContentPlaceHolder1_DDLnPipeLineID")
            .value +
          "'}",
        contentType: "application/json; charset=utf-8",
        dataType: "json",
        success: function (response) {
          if (response.d[0].Msg != null) {
            // alert
            console.log(response.d[0].Msg);
            return;
          }
          //BindTable(response.d);
          for (var i = 0; i < inputs.length - 3; i++) {
            $.each(response.d, function (index, Receipt1) {
              if (i == index && i == 0) {
                inputs[index].value = Receipt1.TaxAmounts;
              } else if (i == index) {
                inputs[index + i].value = Receipt1.TaxAmounts;
              }
            });
          }
          calcTotal();
        },
        failure: function (msg) {
          // alert
          console.log(msg);
        },
      });
    } else {
      var confirm_value1 = document.createElement("INPUT");
      confirm_value1.type = "hidden";
      confirm_value1.name = "confirm_value";

      if (false) {
        var GdRow = $("#ctl00_ContentPlaceHolder1_GVTax tr").length;
        var grid = document.getElementById("ctl00_ContentPlaceHolder1_GVTax");
        var inputs = grid.getElementsByTagName("input");

        var cols;
        var totalcols = 0;
        //var SocietyID = DXSociety.GetValue();
        var SocietyID = $("#ctl00_ContentPlaceHolder1_HFnSocietyID").val();

        $.ajax({
          type: "POST",
          url: "MilkatMaster.asmx/CalculateTax",
          //data: "{'NID':'" + ID + "','SocietyID':'" + document.getElementById("ctl00_ContentPlaceHolder1_DDLNSocietyId").value + "','PropertyType':'" + document.getElementById("ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding").value + "','PropertyValue':'" + document.getElementById("ctl00_ContentPlaceHolder1_TxtNHouseValue").value + "','PropertyArea':'" + document.getElementById("ctl00_ContentPlaceHolder1_TxtnHouseArea").value + "','WaterConn':'" + document.getElementById("ctl00_ContentPlaceHolder1_DDLnPipeLineID").value + "'}",
          data:
            "{'NID':'" +
            ID +
            "','SocietyID':'" +
            SocietyID +
            "','PropertyType':'" +
            document.getElementById(
              "ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding"
            ).value +
            "','PropertyValue':'" +
            document.getElementById("ctl00_ContentPlaceHolder1_TxtNHouseValue")
              .value +
            "','PropertyArea':'" +
            document.getElementById("ctl00_ContentPlaceHolder1_TxtnHouseArea")
              .value +
            "','WaterConn':'" +
            document.getElementById("ctl00_ContentPlaceHolder1_DDLnPipeLineID")
              .value +
            "'}",
          contentType: "application/json; charset=utf-8",
          dataType: "json",
          success: function (response) {
            if (response.d[0].Msg != null) {
              // alert
              console.log(response.d[0].Msg);
              return;
            }
            //BindTable(response.d);
            for (var i = 0; i < inputs.length - 3; i++) {
              $.each(response.d, function (index, Receipt1) {
                if (i == index && i == 0) {
                  inputs[index].value = Receipt1.TaxAmounts;
                } else if (i == index) {
                  inputs[index + i].value = Receipt1.TaxAmounts;
                }
              });
            }
            calcTotal();
          },
          failure: function (msg) {
            // alert
            console.log(msg);
          },
        });
      }
    }
  };
})();
