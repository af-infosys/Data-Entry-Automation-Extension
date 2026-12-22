// override-notify-reciept.js
(function () {
  console.log("✅ Edit Scrippt override injected via external script.");

  window.MilkatMaster = () => {
    var ID = GetParameterValues("ID");
    var E = GetParameterValues("E");
    var D = GetParameterValues("D");
    var Query = "";
    var NID = "";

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

    var grid = document.getElementById("ctl00_ContentPlaceHolder1_GVTax");
    var inputs = grid.getElementsByTagName("input");
    var labels = grid.getElementsByTagName("span");

    //var SocietyID = DXSociety.GetValue();
    var SocietyID = $("#ctl00_ContentPlaceHolder1_HFnSocietyID").val();

    var TaxAmounts = "";
    //            var TaxNames = "";

    var flag = "0";
    //            for (i = 0; i < labels.length; i++) {
    //                var TaxNames = TaxNames + labels[i].innerHTML + "¶";
    //            }

    //            for (i = 0; i < inputs.length; i++) {
    //                var TaxAmounts = TaxAmounts + inputs[i].value + "¶";
    //            }
    var currval = "";
    var j = 0;
    for (i = 0; i < inputs.length; i++) {
      if (flag == "0") {
        currval = labels[j].innerHTML;
        if (currval == "") {
          currval = "0";
        }
        var TaxAmounts = TaxAmounts + currval + "¶";
        flag = "1";
        j = j + 1;
      } else {
        flag = "0";
      }
      currval = inputs[i].value;
      if (currval == "") {
        currval = "0";
      }
      var TaxAmounts = TaxAmounts + currval + "¶";
    }

    var cSurveyType = "";
    if (
      document.getElementById("ctl00_ContentPlaceHolder1_RBSurveyNo").checked ==
      true
    ) {
      cSurveyType = "1";
    } else if (
      document.getElementById("ctl00_ContentPlaceHolder1_RBCitySurveyNo")
        .checked == true
    ) {
      cSurveyType = "2";
    } else {
      cSurveyType = "0";
    }

    //add by drp 08072023
    var grid = document.getElementById("ctl00_ContentPlaceHolder1_GVTax");
    var TxtCurrAmt = $("input[id*=TxtCurrAmt]");
    var TxtPreAmt = $("input[id*=TxtPreAmt]");
    var nTxtCurrAmt1 = TxtCurrAmt[0].value;
    var nTxtCurrAmt2 = TxtCurrAmt[1].value;
    var nTxtCurrAmt3 = TxtCurrAmt[2].value;
    var nTxtCurrAmt4 = TxtCurrAmt[3].value;
    var nTxtCurrAmt5 = TxtCurrAmt[4].value;
    var nTxtCurrAmt6 = TxtCurrAmt[5].value;
    var nTxtCurrAmt7 = TxtCurrAmt[6].value;
    var nTxtCurrAmt8 = TxtCurrAmt[7].value;
    var nTxtCurrAmt9 = TxtCurrAmt[8].value;
    var nTxtCurrAmt10 = TxtCurrAmt[9].value;
    var nTxtCurrAmt11 = TxtCurrAmt[10].value;
    var nTxtCurrAmt12 = TxtCurrAmt[11].value;
    var nTxtCurrAmt13 = TxtCurrAmt[12].value;
    var nTxtPreAmt1 = TxtPreAmt[0].value;
    var nTxtPreAmt2 = TxtPreAmt[1].value;
    var nTxtPreAmt3 = TxtPreAmt[2].value;
    var nTxtPreAmt4 = TxtPreAmt[3].value;
    var nTxtPreAmt5 = TxtPreAmt[4].value;
    var nTxtPreAmt6 = TxtPreAmt[5].value;
    var nTxtPreAmt7 = TxtPreAmt[6].value;
    var nTxtPreAmt8 = TxtPreAmt[7].value;
    var nTxtPreAmt9 = TxtPreAmt[8].value;
    var nTxtPreAmt10 = TxtPreAmt[9].value;
    var nTxtPreAmt11 = TxtPreAmt[10].value;
    var nTxtPreAmt12 = TxtPreAmt[11].value;
    var nTxtPreAmt13 = TxtPreAmt[12].value;

    if (
      document.getElementById("ctl00_ContentPlaceHolder1_TxtCHouseOwnersName")
        .value == ""
    ) {
      alert("મકાન માલીકનું નામ જરૂરી છે.");
      document
        .getElementById("ctl00_ContentPlaceHolder1_TxtCHouseOwnersName")
        .focus();
    } else if (
      document.getElementById("ctl00_ContentPlaceHolder1_DDLSociety").value ==
      "00000000-0000-0000-0000-000000000000"
    ) {
      alert("સોસાયટીનું નામ જરૂરી છે.");
      document.getElementById("ctl00_ContentPlaceHolder1_DDLSociety").focus();
    } else if (
      document.getElementById("ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding")
        .value == "0"
    ) {
      alert("મકાનની ટાઈપ જરૂરી છે.");
      document
        .getElementById("ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding")
        .focus();
    } else if (
      document.getElementById("ctl00_ContentPlaceHolder1_TxtNHouseValue")
        .value == ""
    ) {
      alert("મકાનની કીમત જરૂરી છે.");
      document
        .getElementById("ctl00_ContentPlaceHolder1_TxtNHouseValue")
        .focus();
    } else if (
      document.getElementById("ctl00_ContentPlaceHolder1_DDLnPipeLineID")
        .value == "0"
    ) {
      alert("નળ કનેક્શન જરૂરી છે.");
      document
        .getElementById("ctl00_ContentPlaceHolder1_DDLnPipeLineID")
        .focus();
    } else {
      if (ID == undefined) {
        document.getElementById(
          "ctl00_ContentPlaceHolder1_BtnSave"
        ).disabled = true;
        Query = "I";
        $.ajax({
          url: "MilkatMaster.asmx/MilkatMasterAddUpdateDelete",
          // data:
          //   "{ 'Query':'" +
          //   Query +
          //   "', 'NID':'" +
          //   NID +
          //   "','cMilkatNos':'" +
          //   parseFloat(
          //     document.getElementById("ctl00_ContentPlaceHolder1_TxtcMilkatNos")
          //       .value
          //   ) +
          //   "','CHouseOwnersName':'" +
          //   document.getElementById(
          //     "ctl00_ContentPlaceHolder1_TxtCHouseOwnersName"
          //   ).value +
          //   "','CHouseKeepersName':'" +
          //   document.getElementById(
          //     "ctl00_ContentPlaceHolder1_TxtCHouseKeepersName"
          //   ).value +
          //   "','cHouseKabjedarName':'" +
          //   document.getElementById(
          //     "ctl00_ContentPlaceHolder1_TxtcHouseKabjedarName"
          //   ).value +
          //   "','NSocietyId':'" +
          //   parseFloat(
          //     document.getElementById("ctl00_ContentPlaceHolder1_DDLNSocietyId")
          //       .value
          //   ) +
          //   "','cWardName':'" +
          //   document.getElementById("ctl00_ContentPlaceHolder1_TxtcWardName")
          //     .value +
          //   "','CHouseNo':'" +
          //   document.getElementById("ctl00_ContentPlaceHolder1_TxtCHouseNo")
          //     .value +
          //   "','nLoan':'" +
          //   document.getElementById("ctl00_ContentPlaceHolder1_DDLnLoan").value +
          //   "','NTypeOfBuilding':'" +
          //   document.getElementById(
          //     "ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding"
          //   ).value +
          //   "','NHouseValue':'" +
          //   parseFloat(
          //     document.getElementById("ctl00_ContentPlaceHolder1_TxtNHouseValue")
          //       .value
          //   ) +
          //   "','nHouseArea':'" +
          //   parseFloat(
          //     document.getElementById("ctl00_ContentPlaceHolder1_TxtnHouseArea")
          //       .value
          //   ) +
          //   "','nPipeLineID':'" +
          //   parseFloat(
          //     document.getElementById("ctl00_ContentPlaceHolder1_DDLnPipeLineID")
          //       .value
          //   ) +
          //   "','CDescription':'" +
          //   document.getElementById("ctl00_ContentPlaceHolder1_TxtCDescription")
          //     .value +
          //   "','TaxAmounts':'" +
          //   TaxAmounts +
          //   "','cNarration':'" +
          //   document.getElementById("ctl00_ContentPlaceHolder1_TxtcNarration")
          //     .value +
          //   "' }",
          data:
            "{'Query':'" +
            Query +
            "', 'NID':'" +
            NID +
            "','cMilkatNos':'" +
            parseFloat(
              document.getElementById("ctl00_ContentPlaceHolder1_TxtcMilkatNos")
                .value
            ) +
            "','CHouseOwnersName':'" +
            document.getElementById(
              "ctl00_ContentPlaceHolder1_TxtCHouseOwnersName"
            ).value +
            "','CHouseKeepersName':'" +
            document.getElementById(
              "ctl00_ContentPlaceHolder1_TxtCHouseKeepersName"
            ).value +
            "','cHouseKabjedarName':'" +
            document.getElementById(
              "ctl00_ContentPlaceHolder1_TxtcHouseKabjedarName"
            ).value +
            "','NSocietyId':'" +
            SocietyID +
            "','cWardName':'" +
            document.getElementById("ctl00_ContentPlaceHolder1_TxtcWardName")
              .value +
            "','CHouseNo':'" +
            document.getElementById("ctl00_ContentPlaceHolder1_TxtCHouseNo")
              .value +
            "','nLoan':'" +
            document.getElementById("ctl00_ContentPlaceHolder1_DDLnLoan")
              .value +
            "','NTypeOfBuilding':'" +
            document.getElementById(
              "ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding"
            ).value +
            "','NHouseValue':'" +
            parseFloat(
              document.getElementById(
                "ctl00_ContentPlaceHolder1_TxtNHouseValue"
              ).value
            ) +
            "','nHouseArea':'" +
            parseFloat(
              document.getElementById("ctl00_ContentPlaceHolder1_TxtnHouseArea")
                .value
            ) +
            "','nPipeLineID':'" +
            parseFloat(
              document.getElementById(
                "ctl00_ContentPlaceHolder1_DDLnPipeLineID"
              ).value
            ) +
            "','CDescription':'" +
            document.getElementById("ctl00_ContentPlaceHolder1_TxtCDescription")
              .value +
            "','TaxAmounts':'" +
            TaxAmounts +
            "','cNarration':'" +
            document.getElementById("ctl00_ContentPlaceHolder1_TxtcNarration")
              .value +
            "','cBojoRemarks':'','cBlockNo':'" +
            $("#ctl00_ContentPlaceHolder1_TxtcBlockNo").val() +
            "','cTharavNo':'" +
            $("#ctl00_ContentPlaceHolder1_TxtcTharavNo").val() +
            "','dTharavDate':'" +
            $("#ctl00_ContentPlaceHolder1_TxtdTharavDate").val() +
            "','AadharCard':'" +
            $("#ctl00_ContentPlaceHolder1_HFAdhar").val() +
            "','PanCard':'" +
            $("#ctl00_ContentPlaceHolder1_TxtPanCardNo").val() +
            "','RationCard':'" +
            $("#ctl00_ContentPlaceHolder1_TxtRationCardNo").val() +
            "','MobileNo':'" +
            $("#ctl00_ContentPlaceHolder1_TxtMobileNo").val() +
            "','cSurveyType' : '" +
            cSurveyType +
            "','nSurveyNo':'" +
            $("#ctl00_ContentPlaceHolder1_txtSurveyNo1").val() +
            "','cSurveyNo':'" +
            $("#ctl00_ContentPlaceHolder1_txtSurveyNo2").val() +
            "','cCityOffice':'" +
            $("#ctl00_ContentPlaceHolder1_DDLCityOffice").val() +
            "','cCityWard':'" +
            $("#ctl00_ContentPlaceHolder1_DDLCityWard").val() +
            "','cCitySheet':'" +
            $("#ctl00_ContentPlaceHolder1_txtCitySheetNo").val() +
            "','cCitySurveNo':'" +
            $("#ctl00_ContentPlaceHolder1_txtCitySurveyNo").val() +
            "','cCitySurveyPanchayat':'" +
            $("#ctl00_ContentPlaceHolder1_DDLPanchayat").val() +
            "','nTxtCurrAmt1':'" +
            nTxtCurrAmt1 +
            "','nTxtCurrAmt2':'" +
            nTxtCurrAmt2 +
            "','nTxtCurrAmt3':'" +
            nTxtCurrAmt3 +
            "','nTxtCurrAmt4':'" +
            nTxtCurrAmt4 +
            "','nTxtCurrAmt5':'" +
            nTxtCurrAmt5 +
            "','nTxtCurrAmt6':'" +
            nTxtCurrAmt6 +
            "','nTxtCurrAmt7':'" +
            nTxtCurrAmt7 +
            "','nTxtCurrAmt8':'" +
            nTxtCurrAmt8 +
            "','nTxtCurrAmt9':'" +
            nTxtCurrAmt9 +
            "','nTxtCurrAmt10':'" +
            nTxtCurrAmt10 +
            "','nTxtCurrAmt11':'" +
            nTxtCurrAmt11 +
            "','nTxtCurrAmt12':'" +
            nTxtCurrAmt12 +
            "','nTxtCurrAmt13':'" +
            nTxtCurrAmt13 +
            "','nTxtPreAmt1':'" +
            nTxtPreAmt1 +
            "','nTxtPreAmt2':'" +
            nTxtPreAmt2 +
            "','nTxtPreAmt3':'" +
            nTxtPreAmt3 +
            "','nTxtPreAmt4':'" +
            nTxtPreAmt4 +
            "','nTxtPreAmt5':'" +
            nTxtPreAmt5 +
            "','nTxtPreAmt6':'" +
            nTxtPreAmt6 +
            "','nTxtPreAmt7':'" +
            nTxtPreAmt7 +
            "','nTxtPreAmt8':'" +
            nTxtPreAmt8 +
            "','nTxtPreAmt9':'" +
            nTxtPreAmt9 +
            "','nTxtPreAmt10':'" +
            nTxtPreAmt10 +
            "','nTxtPreAmt11':'" +
            nTxtPreAmt11 +
            "','nTxtPreAmt12':'" +
            nTxtPreAmt12 +
            "','nTxtPreAmt13':'" +
            nTxtPreAmt13 +
            "'}",
          dataType: "json",
          type: "POST",
          contentType: "application/json; charset=utf-8",
          success: function (data) {
            document.getElementById(
              "ctl00_ContentPlaceHolder1_BtnSave"
            ).disabled = false;
            if (data.d.cType == false) {
              // Alert
              console.log(data.d.Msg);
              return;
            } else {
              // Alert
              console.log(
                data.d.Msg +
                  " અને  મિલકત નંબર [ " +
                  data.d.cMilkatNos +
                  " ] છે!"
              );
              if (data.d.Msg != "આ મિલકત પહેલેથી ઉમેરેલ છે.") {
                location.href = "MasterMilkatPV.aspx";
              }
            }
          },
        });
      } else {
        NID = ID;
        if (E == "kEUY7+XbbAk") {
          document.getElementById(
            "ctl00_ContentPlaceHolder1_BtnSave"
          ).disabled = true;
          Query = "U";
          $.ajax({
            url: "MilkatMaster.asmx/MilkatMasterAddUpdateDelete",
            //   data:
            //     "{ 'Query':'" +
            //     Query +
            //     "', 'NID':'" +
            //     NID +
            //     "','cMilkatNos':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_TxtcMilkatNos")
            //       .value +
            //     "','CHouseOwnersName':'" +
            //     document.getElementById(
            //       "ctl00_ContentPlaceHolder1_TxtCHouseOwnersName"
            //     ).value +
            //     "','CHouseKeepersName':'" +
            //     document.getElementById(
            //       "ctl00_ContentPlaceHolder1_TxtCHouseKeepersName"
            //     ).value +
            //     "','cHouseKabjedarName':'" +
            //     document.getElementById(
            //       "ctl00_ContentPlaceHolder1_TxtcHouseKabjedarName"
            //     ).value +
            //     "','NSocietyId':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_DDLNSocietyId")
            //       .value +
            //     "','cWardName':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_TxtcWardName")
            //       .value +
            //     "','CHouseNo':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_TxtCHouseNo")
            //       .value +
            //     "','nLoan':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_DDLnLoan")
            //       .value +
            //     "','NTypeOfBuilding':'" +
            //     document.getElementById(
            //       "ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding"
            //     ).value +
            //     "','NHouseValue':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_TxtNHouseValue")
            //       .value +
            //     "','nHouseArea':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_TxtnHouseArea")
            //       .value +
            //     "','nPipeLineID':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_DDLnPipeLineID")
            //       .value +
            //     "','CDescription':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_TxtCDescription")
            //       .value +
            //     "','TaxAmounts':'" +
            //     TaxAmounts +
            //     "','cNarration':'" +
            //     document.getElementById("ctl00_ContentPlaceHolder1_TxtcNarration")
            //       .value +
            //     "' }",
            data:
              "{'Query':'" +
              Query +
              "', 'NID':'" +
              NID +
              "','cMilkatNos':'" +
              document.getElementById("ctl00_ContentPlaceHolder1_TxtcMilkatNos")
                .value +
              "','CHouseOwnersName':'" +
              document.getElementById(
                "ctl00_ContentPlaceHolder1_TxtCHouseOwnersName"
              ).value +
              "','CHouseKeepersName':'" +
              document.getElementById(
                "ctl00_ContentPlaceHolder1_TxtCHouseKeepersName"
              ).value +
              "','cHouseKabjedarName':'" +
              document.getElementById(
                "ctl00_ContentPlaceHolder1_TxtcHouseKabjedarName"
              ).value +
              "','NSocietyId':'" +
              SocietyID +
              "','cWardName':'" +
              document.getElementById("ctl00_ContentPlaceHolder1_TxtcWardName")
                .value +
              "','CHouseNo':'" +
              document.getElementById("ctl00_ContentPlaceHolder1_TxtCHouseNo")
                .value +
              "','nLoan':'" +
              document.getElementById("ctl00_ContentPlaceHolder1_DDLnLoan")
                .value +
              "','NTypeOfBuilding':'" +
              document.getElementById(
                "ctl00_ContentPlaceHolder1_DDLNTypeOfBuilding"
              ).value +
              "','NHouseValue':'" +
              document.getElementById(
                "ctl00_ContentPlaceHolder1_TxtNHouseValue"
              ).value +
              "','nHouseArea':'" +
              document.getElementById("ctl00_ContentPlaceHolder1_TxtnHouseArea")
                .value +
              "','nPipeLineID':'" +
              document.getElementById(
                "ctl00_ContentPlaceHolder1_DDLnPipeLineID"
              ).value +
              "','CDescription':'" +
              document.getElementById(
                "ctl00_ContentPlaceHolder1_TxtCDescription"
              ).value +
              "','TaxAmounts':'" +
              TaxAmounts +
              "','cNarration':'" +
              document.getElementById("ctl00_ContentPlaceHolder1_TxtcNarration")
                .value +
              "','cBojoRemarks':'','cBlockNo':'" +
              $("#ctl00_ContentPlaceHolder1_TxtcBlockNo").val() +
              "','cTharavNo':'" +
              $("#ctl00_ContentPlaceHolder1_TxtcTharavNo").val() +
              "','dTharavDate':'" +
              $("#ctl00_ContentPlaceHolder1_TxtdTharavDate").val() +
              "','AadharCard':'" +
              $("#ctl00_ContentPlaceHolder1_HFAdhar").val() +
              "','PanCard':'" +
              $("#ctl00_ContentPlaceHolder1_TxtPanCardNo").val() +
              "','RationCard':'" +
              $("#ctl00_ContentPlaceHolder1_TxtRationCardNo").val() +
              "','MobileNo':'" +
              $("#ctl00_ContentPlaceHolder1_TxtMobileNo").val() +
              "','cSurveyType' : '" +
              cSurveyType +
              "','nSurveyNo':'" +
              $("#ctl00_ContentPlaceHolder1_txtSurveyNo1").val() +
              "','cSurveyNo':'" +
              $("#ctl00_ContentPlaceHolder1_txtSurveyNo2").val() +
              "','cCityOffice':'" +
              $("#ctl00_ContentPlaceHolder1_DDLCityOffice").val() +
              "','cCityWard':'" +
              $("#ctl00_ContentPlaceHolder1_DDLCityWard").val() +
              "','cCitySheet':'" +
              $("#ctl00_ContentPlaceHolder1_txtCitySheetNo").val() +
              "','cCitySurveNo':'" +
              $("#ctl00_ContentPlaceHolder1_txtCitySurveyNo").val() +
              "','cCitySurveyPanchayat':'" +
              $("#ctl00_ContentPlaceHolder1_DDLPanchayat").val() +
              "','nTxtCurrAmt1':'" +
              nTxtCurrAmt1 +
              "','nTxtCurrAmt2':'" +
              nTxtCurrAmt2 +
              "','nTxtCurrAmt3':'" +
              nTxtCurrAmt3 +
              "','nTxtCurrAmt4':'" +
              nTxtCurrAmt4 +
              "','nTxtCurrAmt5':'" +
              nTxtCurrAmt5 +
              "','nTxtCurrAmt6':'" +
              nTxtCurrAmt6 +
              "','nTxtCurrAmt7':'" +
              nTxtCurrAmt7 +
              "','nTxtCurrAmt8':'" +
              nTxtCurrAmt8 +
              "','nTxtCurrAmt9':'" +
              nTxtCurrAmt9 +
              "','nTxtCurrAmt10':'" +
              nTxtCurrAmt10 +
              "','nTxtCurrAmt11':'" +
              nTxtCurrAmt11 +
              "','nTxtCurrAmt12':'" +
              nTxtCurrAmt12 +
              "','nTxtCurrAmt13':'" +
              nTxtCurrAmt13 +
              "','nTxtPreAmt1':'" +
              nTxtPreAmt1 +
              "','nTxtPreAmt2':'" +
              nTxtPreAmt2 +
              "','nTxtPreAmt3':'" +
              nTxtPreAmt3 +
              "','nTxtPreAmt4':'" +
              nTxtPreAmt4 +
              "','nTxtPreAmt5':'" +
              nTxtPreAmt5 +
              "','nTxtPreAmt6':'" +
              nTxtPreAmt6 +
              "','nTxtPreAmt7':'" +
              nTxtPreAmt7 +
              "','nTxtPreAmt8':'" +
              nTxtPreAmt8 +
              "','nTxtPreAmt9':'" +
              nTxtPreAmt9 +
              "','nTxtPreAmt10':'" +
              nTxtPreAmt10 +
              "','nTxtPreAmt11':'" +
              nTxtPreAmt11 +
              "','nTxtPreAmt12':'" +
              nTxtPreAmt12 +
              "','nTxtPreAmt13':'" +
              nTxtPreAmt13 +
              "'}",
            dataType: "json",
            type: "POST",
            contentType: "application/json; charset=utf-8",
            success: function (data) {
              // Alert
              console.log(data.d.Msg);
              document.getElementById(
                "ctl00_ContentPlaceHolder1_BtnSave"
              ).disabled = false;
              if (data.d.cType == false) {
                return;
              } else {
                location.href = "ListMasterMilkatPV.aspx";
              }
            },
          });
        } else if (D == "kEUY7+XbbAk") {
          notify("Delete?", "તમે આ માહિતી રદ કરવા માગો છો?");
        }
      }
    }
  };

  // આ માહિતી સફળતાપૂર્વક સુધારાઈ ગઈ છે.
})();
