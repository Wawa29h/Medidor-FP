<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE eagle SYSTEM "eagle.dtd">
<eagle version="9.6.2">
<drawing>
<settings>
<setting alwaysvectorfont="no"/>
<setting verticaltext="up"/>
</settings>
<grid distance="0.1" unitdist="inch" unit="inch" style="lines" multiple="1" display="no" altdistance="0.01" altunitdist="inch" altunit="inch"/>
<layers>
<layer number="1" name="Top" color="4" fill="1" visible="yes" active="yes"/>
<layer number="16" name="Bottom" color="1" fill="1" visible="yes" active="yes"/>
<layer number="17" name="Pads" color="2" fill="1" visible="yes" active="yes"/>
<layer number="18" name="Vias" color="2" fill="1" visible="yes" active="yes"/>
<layer number="19" name="Unrouted" color="6" fill="1" visible="yes" active="yes"/>
<layer number="20" name="Dimension" color="15" fill="1" visible="yes" active="yes"/>
<layer number="21" name="tPlace" color="7" fill="1" visible="yes" active="yes"/>
<layer number="22" name="bPlace" color="7" fill="1" visible="yes" active="yes"/>
<layer number="25" name="tNames" color="7" fill="1" visible="yes" active="yes"/>
<layer number="26" name="bNames" color="7" fill="1" visible="yes" active="yes"/>
<layer number="27" name="tValues" color="7" fill="1" visible="yes" active="yes"/>
<layer number="28" name="bValues" color="7" fill="1" visible="yes" active="yes"/>
<layer number="29" name="tStop" color="7" fill="1" visible="yes" active="yes"/>
<layer number="30" name="bStop" color="7" fill="1" visible="yes" active="yes"/>
<layer number="39" name="tKeepout" color="4" fill="1" visible="yes" active="yes"/>
<layer number="40" name="bKeepout" color="1" fill="1" visible="yes" active="yes"/>
<layer number="41" name="tRestrict" color="4" fill="1" visible="yes" active="yes"/>
<layer number="42" name="bRestrict" color="1" fill="1" visible="yes" active="yes"/>
<layer number="44" name="Drills" color="7" fill="1" visible="yes" active="yes"/>
<layer number="45" name="Holes" color="7" fill="1" visible="yes" active="yes"/>
<layer number="46" name="Milling" color="3" fill="1" visible="yes" active="yes"/>
<layer number="47" name="Measures" color="7" fill="1" visible="yes" active="yes"/>
<layer number="48" name="Document" color="7" fill="1" visible="yes" active="yes"/>
<layer number="49" name="Reference" color="7" fill="1" visible="yes" active="yes"/>
<layer number="51" name="tDocu" color="7" fill="1" visible="yes" active="yes"/>
<layer number="52" name="bDocu" color="7" fill="1" visible="yes" active="yes"/>
<layer number="88" name="SimResults" color="9" fill="1" visible="yes" active="yes"/>
<layer number="89" name="SimProbes" color="9" fill="1" visible="yes" active="yes"/>
<layer number="90" name="Modules" color="5" fill="1" visible="yes" active="yes"/>
<layer number="91" name="Nets" color="2" fill="1" visible="yes" active="yes"/>
<layer number="92" name="Busses" color="1" fill="1" visible="yes" active="yes"/>
<layer number="93" name="Pins" color="2" fill="1" visible="no" active="yes"/>
<layer number="94" name="Symbols" color="4" fill="1" visible="yes" active="yes"/>
<layer number="95" name="Names" color="7" fill="1" visible="yes" active="yes"/>
<layer number="96" name="Values" color="7" fill="1" visible="yes" active="yes"/>
<layer number="97" name="Info" color="7" fill="1" visible="yes" active="yes"/>
<layer number="98" name="Guide" color="6" fill="1" visible="yes" active="yes"/>
</layers>
<schematic xreflabel="%F%N/%S.%C%R" xrefpart="/%S.%C%R">
<libraries>
<library name="medidor_fp">
<packages>
<package name="ESP32_DEVKIT30">
<pad name="1" x="-12.7" y="17.78" drill="1" diameter="1.9" shape="square"/>
<pad name="2" x="-12.7" y="15.24" drill="1" diameter="1.9"/>
<pad name="3" x="-12.7" y="12.7" drill="1" diameter="1.9"/>
<pad name="4" x="-12.7" y="10.16" drill="1" diameter="1.9"/>
<pad name="5" x="-12.7" y="7.62" drill="1" diameter="1.9"/>
<pad name="6" x="-12.7" y="5.08" drill="1" diameter="1.9"/>
<pad name="7" x="-12.7" y="2.54" drill="1" diameter="1.9"/>
<pad name="8" x="-12.7" y="0" drill="1" diameter="1.9"/>
<pad name="9" x="-12.7" y="-2.54" drill="1" diameter="1.9"/>
<pad name="10" x="-12.7" y="-5.08" drill="1" diameter="1.9"/>
<pad name="11" x="-12.7" y="-7.62" drill="1" diameter="1.9"/>
<pad name="12" x="-12.7" y="-10.16" drill="1" diameter="1.9"/>
<pad name="13" x="-12.7" y="-12.7" drill="1" diameter="1.9"/>
<pad name="14" x="-12.7" y="-15.24" drill="1" diameter="1.9"/>
<pad name="15" x="-12.7" y="-17.78" drill="1" diameter="1.9"/>
<pad name="16" x="12.7" y="17.78" drill="1" diameter="1.9"/>
<pad name="17" x="12.7" y="15.24" drill="1" diameter="1.9"/>
<pad name="18" x="12.7" y="12.7" drill="1" diameter="1.9"/>
<pad name="19" x="12.7" y="10.16" drill="1" diameter="1.9"/>
<pad name="20" x="12.7" y="7.62" drill="1" diameter="1.9"/>
<pad name="21" x="12.7" y="5.08" drill="1" diameter="1.9"/>
<pad name="22" x="12.7" y="2.54" drill="1" diameter="1.9"/>
<pad name="23" x="12.7" y="0" drill="1" diameter="1.9"/>
<pad name="24" x="12.7" y="-2.54" drill="1" diameter="1.9"/>
<pad name="25" x="12.7" y="-5.08" drill="1" diameter="1.9"/>
<pad name="26" x="12.7" y="-7.62" drill="1" diameter="1.9"/>
<pad name="27" x="12.7" y="-10.16" drill="1" diameter="1.9"/>
<pad name="28" x="12.7" y="-12.7" drill="1" diameter="1.9"/>
<pad name="29" x="12.7" y="-15.24" drill="1" diameter="1.9"/>
<pad name="30" x="12.7" y="-17.78" drill="1" diameter="1.9"/>
<wire x1="-14.1" y1="-25.3" x2="14.1" y2="-25.3" width="0.2032" layer="21"/>
<wire x1="14.1" y1="-25.3" x2="14.1" y2="26.2" width="0.2032" layer="21"/>
<wire x1="14.1" y1="26.2" x2="-14.1" y2="26.2" width="0.2032" layer="21"/>
<wire x1="-14.1" y1="26.2" x2="-14.1" y2="-25.3" width="0.2032" layer="21"/>
<wire x1="-4" y1="-25.3" x2="4" y2="-25.3" width="0.2032" layer="21"/>
<wire x1="4" y1="-25.3" x2="4" y2="-21.3" width="0.2032" layer="21"/>
<wire x1="4" y1="-21.3" x2="-4" y2="-21.3" width="0.2032" layer="21"/>
<wire x1="-4" y1="-21.3" x2="-4" y2="-25.3" width="0.2032" layer="21"/>
<text x="-2.6" y="-23.9" size="1" layer="21">USB</text>
<wire x1="-9" y1="20.2" x2="9" y2="20.2" width="0.2032" layer="21"/>
<wire x1="9" y1="20.2" x2="9" y2="25.4" width="0.2032" layer="21"/>
<wire x1="9" y1="25.4" x2="-9" y2="25.4" width="0.2032" layer="21"/>
<wire x1="-9" y1="25.4" x2="-9" y2="20.2" width="0.2032" layer="21"/>
<text x="-4.5" y="22.3" size="1" layer="21">ANTENA</text>
<text x="-11.3" y="17.38" size="0.8" layer="21">EN</text>
<text x="-11.3" y="14.84" size="0.8" layer="21">VP</text>
<text x="-11.3" y="12.3" size="0.8" layer="21">VN</text>
<text x="-11.3" y="9.76" size="0.8" layer="21">D34</text>
<text x="-11.3" y="7.22" size="0.8" layer="21">D35</text>
<text x="-11.3" y="4.68" size="0.8" layer="21">D32</text>
<text x="-11.3" y="2.14" size="0.8" layer="21">D33</text>
<text x="-11.3" y="-0.4" size="0.8" layer="21">D25</text>
<text x="-11.3" y="-2.94" size="0.8" layer="21">D26</text>
<text x="-11.3" y="-5.48" size="0.8" layer="21">D27</text>
<text x="-11.3" y="-8.02" size="0.8" layer="21">D14</text>
<text x="-11.3" y="-10.56" size="0.8" layer="21">D12</text>
<text x="-11.3" y="-13.1" size="0.8" layer="21">D13</text>
<text x="-11.3" y="-15.64" size="0.8" layer="21">GND</text>
<text x="-11.3" y="-18.18" size="0.8" layer="21">VIN</text>
<text x="9.428" y="17.38" size="0.8" layer="21">D23</text>
<text x="9.428" y="14.84" size="0.8" layer="21">D22</text>
<text x="9.428" y="12.3" size="0.8" layer="21">TX0</text>
<text x="9.428" y="9.76" size="0.8" layer="21">RX0</text>
<text x="9.428" y="7.22" size="0.8" layer="21">D21</text>
<text x="9.428" y="4.68" size="0.8" layer="21">D19</text>
<text x="9.428" y="2.14" size="0.8" layer="21">D18</text>
<text x="10.052" y="-0.4" size="0.8" layer="21">D5</text>
<text x="9.428" y="-2.94" size="0.8" layer="21">TX2</text>
<text x="9.428" y="-5.48" size="0.8" layer="21">RX2</text>
<text x="10.052" y="-8.02" size="0.8" layer="21">D4</text>
<text x="10.052" y="-10.56" size="0.8" layer="21">D2</text>
<text x="9.428" y="-13.1" size="0.8" layer="21">D15</text>
<text x="9.428" y="-15.64" size="0.8" layer="21">GND</text>
<text x="9.428" y="-18.18" size="0.8" layer="21">3V3</text>
<text x="-6" y="0" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="MOD_ZMPT101B">
<pad name="1" x="-3.81" y="0" drill="1" diameter="1.9" shape="square"/>
<pad name="2" x="-1.27" y="0" drill="1" diameter="1.9"/>
<pad name="3" x="1.27" y="0" drill="1" diameter="1.9"/>
<pad name="4" x="3.81" y="0" drill="1" diameter="1.9"/>
<wire x1="-9.7" y1="-2.5" x2="9.7" y2="-2.5" width="0.2032" layer="21"/>
<wire x1="9.7" y1="-2.5" x2="9.7" y2="47" width="0.2032" layer="21"/>
<wire x1="9.7" y1="47" x2="-9.7" y2="47" width="0.2032" layer="21"/>
<wire x1="-9.7" y1="47" x2="-9.7" y2="-2.5" width="0.2032" layer="21"/>
<text x="-3.41" y="1.6" size="0.8" layer="21" rot="R90">VCC</text>
<text x="-0.87" y="1.6" size="0.8" layer="21" rot="R90">OUT</text>
<text x="1.67" y="1.6" size="0.8" layer="21" rot="R90">GND</text>
<text x="4.21" y="1.6" size="0.8" layer="21" rot="R90">GND</text>
<text x="-8.9" y="45" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="MOD_ACS712">
<pad name="1" x="-2.54" y="0" drill="1" diameter="1.9" shape="square"/>
<pad name="2" x="0" y="0" drill="1" diameter="1.9"/>
<pad name="3" x="2.54" y="0" drill="1" diameter="1.9"/>
<wire x1="-6.5" y1="-2.5" x2="6.5" y2="-2.5" width="0.2032" layer="21"/>
<wire x1="6.5" y1="-2.5" x2="6.5" y2="28.5" width="0.2032" layer="21"/>
<wire x1="6.5" y1="28.5" x2="-6.5" y2="28.5" width="0.2032" layer="21"/>
<wire x1="-6.5" y1="28.5" x2="-6.5" y2="-2.5" width="0.2032" layer="21"/>
<text x="-2.14" y="1.6" size="0.8" layer="21" rot="R90">VCC</text>
<text x="0.4" y="1.6" size="0.8" layer="21" rot="R90">OUT</text>
<text x="2.94" y="1.6" size="0.8" layer="21" rot="R90">GND</text>
<text x="-5.7" y="26.5" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="CON4_LCD">
<pad name="1" x="-3.81" y="0" drill="1" diameter="1.9" shape="square"/>
<pad name="2" x="-1.27" y="0" drill="1" diameter="1.9"/>
<pad name="3" x="1.27" y="0" drill="1" diameter="1.9"/>
<pad name="4" x="3.81" y="0" drill="1" diameter="1.9"/>
<wire x1="-5.08" y1="-1.27" x2="5.08" y2="-1.27" width="0.2032" layer="21"/>
<wire x1="5.08" y1="-1.27" x2="5.08" y2="1.27" width="0.2032" layer="21"/>
<wire x1="5.08" y1="1.27" x2="-5.08" y2="1.27" width="0.2032" layer="21"/>
<wire x1="-5.08" y1="1.27" x2="-5.08" y2="-1.27" width="0.2032" layer="21"/>
<text x="-3.41" y="-3.672" size="0.8" layer="21" rot="R90">GND</text>
<text x="-0.87" y="-3.672" size="0.8" layer="21" rot="R90">VCC</text>
<text x="1.67" y="-3.672" size="0.8" layer="21" rot="R90">SDA</text>
<text x="4.21" y="-3.672" size="0.8" layer="21" rot="R90">SCL</text>
<text x="-5.08" y="1.8" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="CON6_RELE">
<pad name="1" x="-6.35" y="0" drill="1" diameter="1.9" shape="square"/>
<pad name="2" x="-3.81" y="0" drill="1" diameter="1.9"/>
<pad name="3" x="-1.27" y="0" drill="1" diameter="1.9"/>
<pad name="4" x="1.27" y="0" drill="1" diameter="1.9"/>
<pad name="5" x="3.81" y="0" drill="1" diameter="1.9"/>
<pad name="6" x="6.35" y="0" drill="1" diameter="1.9"/>
<wire x1="-7.62" y1="-1.27" x2="7.62" y2="-1.27" width="0.2032" layer="21"/>
<wire x1="7.62" y1="-1.27" x2="7.62" y2="1.27" width="0.2032" layer="21"/>
<wire x1="7.62" y1="1.27" x2="-7.62" y2="1.27" width="0.2032" layer="21"/>
<wire x1="-7.62" y1="1.27" x2="-7.62" y2="-1.27" width="0.2032" layer="21"/>
<text x="-5.95" y="-3.672" size="0.8" layer="21" rot="R90">VCC</text>
<text x="-3.41" y="-3.672" size="0.8" layer="21" rot="R90">GND</text>
<text x="-0.87" y="-3.672" size="0.8" layer="21" rot="R90">IN1</text>
<text x="1.67" y="-3.672" size="0.8" layer="21" rot="R90">IN2</text>
<text x="4.21" y="-3.672" size="0.8" layer="21" rot="R90">IN3</text>
<text x="6.75" y="-3.672" size="0.8" layer="21" rot="R90">IN4</text>
<text x="-7.62" y="1.8" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="TB2_HV">
<pad name="1" x="-2.54" y="0" drill="1.3" diameter="2.5" shape="square"/>
<pad name="2" x="2.54" y="0" drill="1.3" diameter="2.5"/>
<wire x1="-5.08" y1="-3.75" x2="5.08" y2="-3.75" width="0.2032" layer="21"/>
<wire x1="5.08" y1="-3.75" x2="5.08" y2="3.75" width="0.2032" layer="21"/>
<wire x1="5.08" y1="3.75" x2="-5.08" y2="3.75" width="0.2032" layer="21"/>
<wire x1="-5.08" y1="3.75" x2="-5.08" y2="-3.75" width="0.2032" layer="21"/>
<text x="-5.08" y="4.2" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="FUSE_5X20">
<pad name="1" x="-11.25" y="0" drill="1.3" diameter="3"/>
<pad name="2" x="11.25" y="0" drill="1.3" diameter="3"/>
<wire x1="-15" y1="-4.75" x2="15" y2="-4.75" width="0.2032" layer="21"/>
<wire x1="15" y1="-4.75" x2="15" y2="4.75" width="0.2032" layer="21"/>
<wire x1="15" y1="4.75" x2="-15" y2="4.75" width="0.2032" layer="21"/>
<wire x1="-15" y1="4.75" x2="-15" y2="-4.75" width="0.2032" layer="21"/>
<wire x1="-10" y1="-2.5" x2="10" y2="-2.5" width="0.2032" layer="21"/>
<wire x1="10" y1="-2.5" x2="10" y2="2.5" width="0.2032" layer="21"/>
<wire x1="10" y1="2.5" x2="-10" y2="2.5" width="0.2032" layer="21"/>
<wire x1="-10" y1="2.5" x2="-10" y2="-2.5" width="0.2032" layer="21"/>
<text x="-3" y="-0.6" size="1.27" layer="21">1 A</text>
<text x="-15" y="5.2" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="R0207_10">
<pad name="1" x="-5.08" y="0" drill="0.9" diameter="2"/>
<pad name="2" x="5.08" y="0" drill="0.9" diameter="2"/>
<wire x1="-3.15" y1="-1.25" x2="3.15" y2="-1.25" width="0.2032" layer="21"/>
<wire x1="3.15" y1="-1.25" x2="3.15" y2="1.25" width="0.2032" layer="21"/>
<wire x1="3.15" y1="1.25" x2="-3.15" y2="1.25" width="0.2032" layer="21"/>
<wire x1="-3.15" y1="1.25" x2="-3.15" y2="-1.25" width="0.2032" layer="21"/>
<text x="-3.15" y="1.7" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="C050-025X050">
<pad name="1" x="-2.54" y="0" drill="0.8" diameter="1.8"/>
<pad name="2" x="2.54" y="0" drill="0.8" diameter="1.8"/>
<wire x1="-2.5" y1="-1.25" x2="2.5" y2="-1.25" width="0.2032" layer="21"/>
<wire x1="2.5" y1="-1.25" x2="2.5" y2="1.25" width="0.2032" layer="21"/>
<wire x1="2.5" y1="1.25" x2="-2.5" y2="1.25" width="0.2032" layer="21"/>
<wire x1="-2.5" y1="1.25" x2="-2.5" y2="-1.25" width="0.2032" layer="21"/>
<text x="-2.5" y="1.7" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="E2.5-6.3">
<pad name="+" x="-1.25" y="0" drill="0.8" diameter="1.7" shape="square"/>
<pad name="-" x="1.25" y="0" drill="0.8" diameter="1.7"/>
<circle x="0" y="0" radius="3.15" width="0.2032" layer="21"/>
<text x="-2.9" y="0.9" size="1.27" layer="21">+</text>
<text x="-3.15" y="3.6" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="LED5MM">
<pad name="A" x="-1.27" y="0" drill="0.8" diameter="1.7"/>
<pad name="K" x="1.27" y="0" drill="0.8" diameter="1.7" shape="square"/>
<circle x="0" y="0" radius="2.9" width="0.2032" layer="21"/>
<wire x1="2.3" y1="-1.75" x2="2.3" y2="1.75" width="0.3" layer="21"/>
<text x="-2.9" y="3.3" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="TACT6X6">
<pad name="1" x="-3.25" y="2.25" drill="1" diameter="2"/>
<pad name="2" x="3.25" y="2.25" drill="1" diameter="2"/>
<pad name="3" x="-3.25" y="-2.25" drill="1" diameter="2"/>
<pad name="4" x="3.25" y="-2.25" drill="1" diameter="2"/>
<wire x1="-3" y1="-3" x2="3" y2="-3" width="0.2032" layer="21"/>
<wire x1="3" y1="-3" x2="3" y2="3" width="0.2032" layer="21"/>
<wire x1="3" y1="3" x2="-3" y2="3" width="0.2032" layer="21"/>
<wire x1="-3" y1="3" x2="-3" y2="-3" width="0.2032" layer="21"/>
<circle x="0" y="0" radius="1.75" width="0.2032" layer="21"/>
<text x="-3" y="3.6" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="PUENTE_12.7">
<pad name="1" x="-6.35" y="0" drill="0.8" diameter="1.7"/>
<pad name="2" x="6.35" y="0" drill="0.8" diameter="1.7"/>
<wire x1="-5.45" y1="0" x2="5.45" y2="0" width="0.3" layer="21"/>
<text x="-6.35" y="1.2" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="PUENTE_10.16">
<pad name="1" x="-5.08" y="0" drill="0.8" diameter="1.7"/>
<pad name="2" x="5.08" y="0" drill="0.8" diameter="1.7"/>
<wire x1="-4.18" y1="0" x2="4.18" y2="0" width="0.3" layer="21"/>
<text x="-5.08" y="1.2" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="PUENTE_15.24">
<pad name="1" x="-7.62" y="0" drill="0.8" diameter="1.7"/>
<pad name="2" x="7.62" y="0" drill="0.8" diameter="1.7"/>
<wire x1="-6.72" y1="0" x2="6.72" y2="0" width="0.3" layer="21"/>
<text x="-7.62" y="1.2" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="PUENTE_5.08">
<pad name="1" x="-2.54" y="0" drill="0.8" diameter="1.7"/>
<pad name="2" x="2.54" y="0" drill="0.8" diameter="1.7"/>
<wire x1="-1.64" y1="0" x2="1.64" y2="0" width="0.3" layer="21"/>
<text x="-2.54" y="1.2" size="1.27" layer="25">&gt;NAME</text>
</package>
<package name="PUENTE_7.62">
<pad name="1" x="-3.81" y="0" drill="0.8" diameter="1.7"/>
<pad name="2" x="3.81" y="0" drill="0.8" diameter="1.7"/>
<wire x1="-2.91" y1="0" x2="2.91" y2="0" width="0.3" layer="21"/>
<text x="-3.81" y="1.2" size="1.27" layer="25">&gt;NAME</text>
</package>
</packages>
<symbols>
<symbol name="ESP32">
<wire x1="-12.7" y1="-15.24" x2="12.7" y2="-15.24" width="0.4064" layer="94"/>
<wire x1="12.7" y1="-15.24" x2="12.7" y2="12.7" width="0.4064" layer="94"/>
<wire x1="12.7" y1="12.7" x2="-12.7" y2="12.7" width="0.4064" layer="94"/>
<wire x1="-12.7" y1="12.7" x2="-12.7" y2="-15.24" width="0.4064" layer="94"/>
<pin name="VIN" x="-15.24" y="10.16" visible="pin" length="short" direction="pas"/>
<pin name="3V3" x="-15.24" y="7.62" visible="pin" length="short" direction="pas"/>
<pin name="GND" x="-15.24" y="5.08" visible="pin" length="short" direction="pas"/>
<pin name="GPIO34" x="-15.24" y="2.54" visible="pin" length="short" direction="pas"/>
<pin name="GPIO35" x="-15.24" y="0" visible="pin" length="short" direction="pas"/>
<pin name="GPIO13" x="-15.24" y="-2.54" visible="pin" length="short" direction="pas"/>
<pin name="GPIO21" x="15.24" y="10.16" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GPIO22" x="15.24" y="7.62" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GPIO25" x="15.24" y="5.08" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GPIO26" x="15.24" y="2.54" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GPIO27" x="15.24" y="0" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GPIO14" x="15.24" y="-2.54" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GPIO16" x="15.24" y="-5.08" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GPIO17" x="15.24" y="-7.62" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GPIO18" x="15.24" y="-10.16" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GPIO19" x="15.24" y="-12.7" visible="pin" length="short" direction="pas" rot="R180"/>
</symbol>
<symbol name="ZMPT101B">
<wire x1="-10.16" y1="-5.08" x2="10.16" y2="-5.08" width="0.4064" layer="94"/>
<wire x1="10.16" y1="-5.08" x2="10.16" y2="5.08" width="0.4064" layer="94"/>
<wire x1="10.16" y1="5.08" x2="-10.16" y2="5.08" width="0.4064" layer="94"/>
<wire x1="-10.16" y1="5.08" x2="-10.16" y2="-5.08" width="0.4064" layer="94"/>
<pin name="VCC" x="12.7" y="2.54" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="OUT" x="12.7" y="0" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GND" x="12.7" y="-2.54" visible="pin" length="short" direction="pas" rot="R180"/>
</symbol>
<symbol name="ACS712">
<wire x1="-10.16" y1="-5.08" x2="10.16" y2="-5.08" width="0.4064" layer="94"/>
<wire x1="10.16" y1="-5.08" x2="10.16" y2="5.08" width="0.4064" layer="94"/>
<wire x1="10.16" y1="5.08" x2="-10.16" y2="5.08" width="0.4064" layer="94"/>
<wire x1="-10.16" y1="5.08" x2="-10.16" y2="-5.08" width="0.4064" layer="94"/>
<pin name="VCC" x="12.7" y="2.54" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="OUT" x="12.7" y="0" visible="pin" length="short" direction="pas" rot="R180"/>
<pin name="GND" x="12.7" y="-2.54" visible="pin" length="short" direction="pas" rot="R180"/>
</symbol>
<symbol name="LCD_I2C">
<wire x1="-10.16" y1="-7.62" x2="10.16" y2="-7.62" width="0.4064" layer="94"/>
<wire x1="10.16" y1="-7.62" x2="10.16" y2="5.08" width="0.4064" layer="94"/>
<wire x1="10.16" y1="5.08" x2="-10.16" y2="5.08" width="0.4064" layer="94"/>
<wire x1="-10.16" y1="5.08" x2="-10.16" y2="-7.62" width="0.4064" layer="94"/>
<pin name="GND" x="-12.7" y="2.54" visible="pin" length="short" direction="pas"/>
<pin name="VCC" x="-12.7" y="0" visible="pin" length="short" direction="pas"/>
<pin name="SDA" x="-12.7" y="-2.54" visible="pin" length="short" direction="pas"/>
<pin name="SCL" x="-12.7" y="-5.08" visible="pin" length="short" direction="pas"/>
</symbol>
<symbol name="RELES">
<wire x1="-10.16" y1="-10.16" x2="10.16" y2="-10.16" width="0.4064" layer="94"/>
<wire x1="10.16" y1="-10.16" x2="10.16" y2="7.62" width="0.4064" layer="94"/>
<wire x1="10.16" y1="7.62" x2="-10.16" y2="7.62" width="0.4064" layer="94"/>
<wire x1="-10.16" y1="7.62" x2="-10.16" y2="-10.16" width="0.4064" layer="94"/>
<pin name="VCC" x="-12.7" y="5.08" visible="pin" length="short" direction="pas"/>
<pin name="GND" x="-12.7" y="2.54" visible="pin" length="short" direction="pas"/>
<pin name="IN1" x="-12.7" y="0" visible="pin" length="short" direction="pas"/>
<pin name="IN2" x="-12.7" y="-2.54" visible="pin" length="short" direction="pas"/>
<pin name="IN3" x="-12.7" y="-5.08" visible="pin" length="short" direction="pas"/>
<pin name="IN4" x="-12.7" y="-7.62" visible="pin" length="short" direction="pas"/>
</symbol>
<symbol name="BORNERA2">
<wire x1="-2.54" y1="-5.08" x2="2.54" y2="-5.08" width="0.254" layer="94"/>
<wire x1="2.54" y1="-5.08" x2="2.54" y2="2.54" width="0.254" layer="94"/>
<wire x1="2.54" y1="2.54" x2="-2.54" y2="2.54" width="0.254" layer="94"/>
<wire x1="-2.54" y1="2.54" x2="-2.54" y2="-5.08" width="0.254" layer="94"/>
<pin name="1" x="7.62" y="0" visible="pin" length="middle" direction="pas" rot="R180"/>
<pin name="2" x="7.62" y="-2.54" visible="pin" length="middle" direction="pas" rot="R180"/>
</symbol>
<symbol name="R">
<wire x1="-2.54" y1="-0.889" x2="2.54" y2="-0.889" width="0.254" layer="94"/>
<wire x1="2.54" y1="-0.889" x2="2.54" y2="0.889" width="0.254" layer="94"/>
<wire x1="2.54" y1="0.889" x2="-2.54" y2="0.889" width="0.254" layer="94"/>
<wire x1="-2.54" y1="0.889" x2="-2.54" y2="-0.889" width="0.254" layer="94"/>
<pin name="1" x="-5.08" y="0" visible="off" length="short" direction="pas"/>
<pin name="2" x="5.08" y="0" visible="off" length="short" direction="pas" rot="R180"/>
</symbol>
<symbol name="F">
<wire x1="-2.54" y1="-0.889" x2="2.54" y2="-0.889" width="0.254" layer="94"/>
<wire x1="2.54" y1="-0.889" x2="2.54" y2="0.889" width="0.254" layer="94"/>
<wire x1="2.54" y1="0.889" x2="-2.54" y2="0.889" width="0.254" layer="94"/>
<wire x1="-2.54" y1="0.889" x2="-2.54" y2="-0.889" width="0.254" layer="94"/>
<wire x1="-2.54" y1="0" x2="2.54" y2="0" width="0.1524" layer="94"/>
<pin name="1" x="-5.08" y="0" visible="off" length="short" direction="pas"/>
<pin name="2" x="5.08" y="0" visible="off" length="short" direction="pas" rot="R180"/>
</symbol>
<symbol name="C">
<wire x1="0" y1="2.54" x2="0" y2="0.508" width="0.1524" layer="94"/>
<wire x1="-1.524" y1="0.508" x2="1.524" y2="0.508" width="0.254" layer="94"/>
<wire x1="-1.524" y1="-0.508" x2="1.524" y2="-0.508" width="0.254" layer="94"/>
<wire x1="0" y1="-0.508" x2="0" y2="-2.54" width="0.1524" layer="94"/>
<pin name="1" x="0" y="5.08" visible="off" length="short" direction="pas" rot="R270"/>
<pin name="2" x="0" y="-5.08" visible="off" length="short" direction="pas" rot="R90"/>
</symbol>
<symbol name="CPOL">
<wire x1="0" y1="2.54" x2="0" y2="0.762" width="0.1524" layer="94"/>
<wire x1="-1.524" y1="0.254" x2="1.524" y2="0.254" width="0.254" layer="94"/>
<wire x1="1.524" y1="0.254" x2="1.524" y2="0.762" width="0.254" layer="94"/>
<wire x1="1.524" y1="0.762" x2="-1.524" y2="0.762" width="0.254" layer="94"/>
<wire x1="-1.524" y1="0.762" x2="-1.524" y2="0.254" width="0.254" layer="94"/>
<rectangle x1="-1.524" y1="-0.762" x2="1.524" y2="-0.254" layer="94"/>
<wire x1="0" y1="-0.254" x2="0" y2="-2.54" width="0.1524" layer="94"/>
<text x="-2.6" y="1" size="1.27" layer="94">+</text>
<pin name="+" x="0" y="5.08" visible="off" length="short" direction="pas" rot="R270"/>
<pin name="-" x="0" y="-5.08" visible="off" length="short" direction="pas" rot="R90"/>
</symbol>
<symbol name="LED">
<wire x1="-2.54" y1="0" x2="-1.27" y2="0" width="0.1524" layer="94"/>
<wire x1="-1.27" y1="1.27" x2="-1.27" y2="-1.27" width="0.254" layer="94"/>
<wire x1="-1.27" y1="1.27" x2="1.27" y2="0" width="0.254" layer="94"/>
<wire x1="-1.27" y1="-1.27" x2="1.27" y2="0" width="0.254" layer="94"/>
<wire x1="1.27" y1="1.27" x2="1.27" y2="-1.27" width="0.254" layer="94"/>
<wire x1="1.27" y1="0" x2="2.54" y2="0" width="0.1524" layer="94"/>
<wire x1="0" y1="1.6" x2="1" y2="2.6" width="0.1524" layer="94"/>
<wire x1="1" y1="1.6" x2="2" y2="2.6" width="0.1524" layer="94"/>
<pin name="A" x="-5.08" y="0" visible="off" length="short" direction="pas"/>
<pin name="K" x="5.08" y="0" visible="off" length="short" direction="pas" rot="R180"/>
</symbol>
<symbol name="PULSADOR">
<wire x1="-2.54" y1="0" x2="-1.6" y2="0" width="0.1524" layer="94"/>
<wire x1="-1.6" y1="0" x2="1.6" y2="1.2" width="0.254" layer="94"/>
<wire x1="1.6" y1="0" x2="2.54" y2="0" width="0.1524" layer="94"/>
<wire x1="0" y1="0.6" x2="0" y2="2" width="0.1524" layer="94"/>
<wire x1="-1.2" y1="2" x2="1.2" y2="2" width="0.254" layer="94"/>
<pin name="1" x="-5.08" y="0" visible="off" length="short" direction="pas"/>
<pin name="2" x="5.08" y="0" visible="off" length="short" direction="pas" rot="R180"/>
</symbol>
<symbol name="PUENTE">
<wire x1="-2.54" y1="0" x2="2.54" y2="0" width="0.254" layer="94" curve="-120"/>
<pin name="1" x="-5.08" y="0" visible="off" length="short" direction="pas"/>
<pin name="2" x="5.08" y="0" visible="off" length="short" direction="pas" rot="R180"/>
</symbol>
</symbols>
<devicesets>
<deviceset name="ESP32_DEVKIT30" prefix="U" uservalue="yes"><gates><gate name="G$1" symbol="ESP32" x="0" y="0"/></gates><devices><device name="" package="ESP32_DEVKIT30"><connects><connect gate="G$1" pin="VIN" pad="15"/><connect gate="G$1" pin="3V3" pad="30"/><connect gate="G$1" pin="GND" pad="14 29"/><connect gate="G$1" pin="GPIO34" pad="4"/><connect gate="G$1" pin="GPIO35" pad="5"/><connect gate="G$1" pin="GPIO13" pad="13"/><connect gate="G$1" pin="GPIO21" pad="20"/><connect gate="G$1" pin="GPIO22" pad="17"/><connect gate="G$1" pin="GPIO25" pad="8"/><connect gate="G$1" pin="GPIO26" pad="9"/><connect gate="G$1" pin="GPIO27" pad="10"/><connect gate="G$1" pin="GPIO14" pad="11"/><connect gate="G$1" pin="GPIO16" pad="25"/><connect gate="G$1" pin="GPIO17" pad="24"/><connect gate="G$1" pin="GPIO18" pad="22"/><connect gate="G$1" pin="GPIO19" pad="21"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="ZMPT101B" prefix="U" uservalue="yes"><gates><gate name="G$1" symbol="ZMPT101B" x="0" y="0"/></gates><devices><device name="" package="MOD_ZMPT101B"><connects><connect gate="G$1" pin="VCC" pad="1"/><connect gate="G$1" pin="OUT" pad="2"/><connect gate="G$1" pin="GND" pad="3 4"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="ACS712" prefix="U" uservalue="yes"><gates><gate name="G$1" symbol="ACS712" x="0" y="0"/></gates><devices><device name="" package="MOD_ACS712"><connects><connect gate="G$1" pin="VCC" pad="1"/><connect gate="G$1" pin="OUT" pad="2"/><connect gate="G$1" pin="GND" pad="3"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="CON_LCD" prefix="J" uservalue="yes"><gates><gate name="G$1" symbol="LCD_I2C" x="0" y="0"/></gates><devices><device name="" package="CON4_LCD"><connects><connect gate="G$1" pin="GND" pad="1"/><connect gate="G$1" pin="VCC" pad="2"/><connect gate="G$1" pin="SDA" pad="3"/><connect gate="G$1" pin="SCL" pad="4"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="CON_RELES" prefix="J" uservalue="yes"><gates><gate name="G$1" symbol="RELES" x="0" y="0"/></gates><devices><device name="" package="CON6_RELE"><connects><connect gate="G$1" pin="VCC" pad="1"/><connect gate="G$1" pin="GND" pad="2"/><connect gate="G$1" pin="IN1" pad="3"/><connect gate="G$1" pin="IN2" pad="4"/><connect gate="G$1" pin="IN3" pad="5"/><connect gate="G$1" pin="IN4" pad="6"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="BORNERA_120V" prefix="J" uservalue="yes"><gates><gate name="G$1" symbol="BORNERA2" x="0" y="0"/></gates><devices><device name="" package="TB2_HV"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="FUSIBLE" prefix="F" uservalue="yes"><gates><gate name="G$1" symbol="F" x="0" y="0"/></gates><devices><device name="" package="FUSE_5X20"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="R" prefix="R" uservalue="yes"><gates><gate name="G$1" symbol="R" x="0" y="0"/></gates><devices><device name="" package="R0207_10"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="C_CERAMICO" prefix="C" uservalue="yes"><gates><gate name="G$1" symbol="C" x="0" y="0"/></gates><devices><device name="" package="C050-025X050"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="C_ELECTRO" prefix="C" uservalue="yes"><gates><gate name="G$1" symbol="CPOL" x="0" y="0"/></gates><devices><device name="" package="E2.5-6.3"><connects><connect gate="G$1" pin="+" pad="+"/><connect gate="G$1" pin="-" pad="-"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="LED" prefix="D" uservalue="yes"><gates><gate name="G$1" symbol="LED" x="0" y="0"/></gates><devices><device name="" package="LED5MM"><connects><connect gate="G$1" pin="A" pad="A"/><connect gate="G$1" pin="K" pad="K"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="PULSADOR" prefix="SW" uservalue="yes"><gates><gate name="G$1" symbol="PULSADOR" x="0" y="0"/></gates><devices><device name="" package="TACT6X6"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="4"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="PUENTE_12.7MM" prefix="JP" uservalue="yes"><gates><gate name="G$1" symbol="PUENTE" x="0" y="0"/></gates><devices><device name="" package="PUENTE_12.7"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="PUENTE_10.16MM" prefix="JP" uservalue="yes"><gates><gate name="G$1" symbol="PUENTE" x="0" y="0"/></gates><devices><device name="" package="PUENTE_10.16"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="PUENTE_15.24MM" prefix="JP" uservalue="yes"><gates><gate name="G$1" symbol="PUENTE" x="0" y="0"/></gates><devices><device name="" package="PUENTE_15.24"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="PUENTE_5.08MM" prefix="JP" uservalue="yes"><gates><gate name="G$1" symbol="PUENTE" x="0" y="0"/></gates><devices><device name="" package="PUENTE_5.08"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="PUENTE_7.62MM" prefix="JP" uservalue="yes"><gates><gate name="G$1" symbol="PUENTE" x="0" y="0"/></gates><devices><device name="" package="PUENTE_7.62"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
</devicesets>
</library>
</libraries>
<attributes>
</attributes>
<variantdefs>
</variantdefs>
<classes>
<class number="0" name="default" width="0" drill="0">
</class>
<class number="1" name="120V" width="2" drill="0">
</class>
</classes>
<parts>
<part name="J3" library="medidor_fp" deviceset="BORNERA_120V" device="" value="RED 120V"/>
<part name="J4" library="medidor_fp" deviceset="BORNERA_120V" device="" value="A ZMPT101B"/>
<part name="J5" library="medidor_fp" deviceset="BORNERA_120V" device="" value="A ACS712/MOTOR"/>
<part name="F1" library="medidor_fp" deviceset="FUSIBLE" device="" value="1A 5x20"/>
<part name="U2" library="medidor_fp" deviceset="ZMPT101B" device="" value="ZMPT101B"/>
<part name="U3" library="medidor_fp" deviceset="ACS712" device="" value="ACS712-30A"/>
<part name="U1" library="medidor_fp" deviceset="ESP32_DEVKIT30" device="" value="ESP32 DEVKIT 30P"/>
<part name="J1" library="medidor_fp" deviceset="CON_LCD" device="" value="LCD I2C"/>
<part name="J2" library="medidor_fp" deviceset="CON_RELES" device="" value="MODULO 4 RELES"/>
<part name="R1" library="medidor_fp" deviceset="R" device="" value="10k"/>
<part name="R2" library="medidor_fp" deviceset="R" device="" value="20k"/>
<part name="C4" library="medidor_fp" deviceset="C_CERAMICO" device="" value="10nF"/>
<part name="C5" library="medidor_fp" deviceset="C_CERAMICO" device="" value="10nF"/>
<part name="C1" library="medidor_fp" deviceset="C_CERAMICO" device="" value="100nF"/>
<part name="C2" library="medidor_fp" deviceset="C_CERAMICO" device="" value="100nF"/>
<part name="C3" library="medidor_fp" deviceset="C_ELECTRO" device="" value="10uF 16V"/>
<part name="R3" library="medidor_fp" deviceset="R" device="" value="220R"/>
<part name="D1" library="medidor_fp" deviceset="LED" device="" value="BOBINA 1"/>
<part name="R4" library="medidor_fp" deviceset="R" device="" value="220R"/>
<part name="D2" library="medidor_fp" deviceset="LED" device="" value="BOBINA 2"/>
<part name="R5" library="medidor_fp" deviceset="R" device="" value="220R"/>
<part name="D3" library="medidor_fp" deviceset="LED" device="" value="BOBINA 3"/>
<part name="R6" library="medidor_fp" deviceset="R" device="" value="220R"/>
<part name="D4" library="medidor_fp" deviceset="LED" device="" value="FP &gt;= 0.95"/>
<part name="SW1" library="medidor_fp" deviceset="PULSADOR" device="" value="BOTON"/>
<part name="JP1" library="medidor_fp" deviceset="PUENTE_12.7MM" device="" value="PUENTE 12.7 mm"/>
<part name="JP2" library="medidor_fp" deviceset="PUENTE_10.16MM" device="" value="PUENTE 10.16 mm"/>
<part name="JP3" library="medidor_fp" deviceset="PUENTE_12.7MM" device="" value="PUENTE 12.7 mm"/>
<part name="JP4" library="medidor_fp" deviceset="PUENTE_15.24MM" device="" value="PUENTE 15.24 mm"/>
<part name="JP5" library="medidor_fp" deviceset="PUENTE_10.16MM" device="" value="PUENTE 10.16 mm"/>
<part name="JP6" library="medidor_fp" deviceset="PUENTE_15.24MM" device="" value="PUENTE 15.24 mm"/>
<part name="JP7" library="medidor_fp" deviceset="PUENTE_12.7MM" device="" value="PUENTE 12.7 mm"/>
<part name="JP8" library="medidor_fp" deviceset="PUENTE_15.24MM" device="" value="PUENTE 15.24 mm"/>
<part name="JP9" library="medidor_fp" deviceset="PUENTE_15.24MM" device="" value="PUENTE 15.24 mm"/>
<part name="JP10" library="medidor_fp" deviceset="PUENTE_5.08MM" device="" value="PUENTE 5.08 mm"/>
<part name="JP11" library="medidor_fp" deviceset="PUENTE_10.16MM" device="" value="PUENTE 10.16 mm"/>
<part name="JP12" library="medidor_fp" deviceset="PUENTE_12.7MM" device="" value="PUENTE 12.7 mm"/>
<part name="JP13" library="medidor_fp" deviceset="PUENTE_5.08MM" device="" value="PUENTE 5.08 mm"/>
<part name="JP14" library="medidor_fp" deviceset="PUENTE_7.62MM" device="" value="PUENTE 7.62 mm"/>
<part name="JP15" library="medidor_fp" deviceset="PUENTE_7.62MM" device="" value="PUENTE 7.62 mm"/>
<part name="JP16" library="medidor_fp" deviceset="PUENTE_10.16MM" device="" value="PUENTE 10.16 mm"/>
<part name="JP17" library="medidor_fp" deviceset="PUENTE_15.24MM" device="" value="PUENTE 15.24 mm"/>
<part name="JP18" library="medidor_fp" deviceset="PUENTE_15.24MM" device="" value="PUENTE 15.24 mm"/>
<part name="JP19" library="medidor_fp" deviceset="PUENTE_10.16MM" device="" value="PUENTE 10.16 mm"/>
</parts>
<sheets>
<sheet>
<plain>
</plain>
<instances>
<instance part="J3" gate="G$1" x="0" y="182.88" smashed="yes"><attribute name="NAME" x="-2.54" y="186.18" size="1.778" layer="95"/><attribute name="VALUE" x="-2.54" y="175.28" size="1.778" layer="96"/></instance>
<instance part="J4" gate="G$1" x="0" y="152.4" smashed="yes"><attribute name="NAME" x="-2.54" y="155.7" size="1.778" layer="95"/><attribute name="VALUE" x="-2.54" y="144.8" size="1.778" layer="96"/></instance>
<instance part="J5" gate="G$1" x="0" y="121.92" smashed="yes"><attribute name="NAME" x="-2.54" y="125.22" size="1.778" layer="95"/><attribute name="VALUE" x="-2.54" y="114.32" size="1.778" layer="96"/></instance>
<instance part="F1" gate="G$1" x="60.96" y="182.88" smashed="yes"><attribute name="NAME" x="57.15" y="184.68" size="1.778" layer="95"/><attribute name="VALUE" x="57.15" y="179.28" size="1.778" layer="96"/></instance>
<instance part="U2" gate="G$1" x="0" y="76.2" smashed="yes"><attribute name="NAME" x="-10.16" y="82.296" size="1.778" layer="95"/><attribute name="VALUE" x="-10.16" y="68.58" size="1.778" layer="96"/></instance>
<instance part="U3" gate="G$1" x="0" y="30.48" smashed="yes"><attribute name="NAME" x="-10.16" y="36.576" size="1.778" layer="95"/><attribute name="VALUE" x="-10.16" y="22.86" size="1.778" layer="96"/></instance>
<instance part="U1" gate="G$1" x="162.56" y="86.36" smashed="yes"><attribute name="NAME" x="149.86" y="100.076" size="1.778" layer="95"/><attribute name="VALUE" x="149.86" y="68.58" size="1.778" layer="96"/></instance>
<instance part="J1" gate="G$1" x="284.48" y="193.04" smashed="yes"><attribute name="NAME" x="274.32" y="199.136" size="1.778" layer="95"/><attribute name="VALUE" x="274.32" y="182.88" size="1.778" layer="96"/></instance>
<instance part="J2" gate="G$1" x="284.48" y="147.32" smashed="yes"><attribute name="NAME" x="274.32" y="155.956" size="1.778" layer="95"/><attribute name="VALUE" x="274.32" y="134.62" size="1.778" layer="96"/></instance>
<instance part="R1" gate="G$1" x="76.2" y="50.8" smashed="yes"><attribute name="NAME" x="72.39" y="52.6" size="1.778" layer="95"/><attribute name="VALUE" x="72.39" y="47.2" size="1.778" layer="96"/></instance>
<instance part="R2" gate="G$1" x="76.2" y="20.32" smashed="yes"><attribute name="NAME" x="72.39" y="22.12" size="1.778" layer="95"/><attribute name="VALUE" x="72.39" y="16.72" size="1.778" layer="96"/></instance>
<instance part="C4" gate="G$1" x="111.76" y="66.04" smashed="yes"><attribute name="NAME" x="113.76" y="66.84" size="1.778" layer="95"/><attribute name="VALUE" x="113.76" y="63.64" size="1.778" layer="96"/></instance>
<instance part="C5" gate="G$1" x="111.76" y="30.48" smashed="yes"><attribute name="NAME" x="113.76" y="31.28" size="1.778" layer="95"/><attribute name="VALUE" x="113.76" y="28.08" size="1.778" layer="96"/></instance>
<instance part="C1" gate="G$1" x="76.2" y="101.6" smashed="yes"><attribute name="NAME" x="78.2" y="102.4" size="1.778" layer="95"/><attribute name="VALUE" x="78.2" y="99.2" size="1.778" layer="96"/></instance>
<instance part="C2" gate="G$1" x="111.76" y="101.6" smashed="yes"><attribute name="NAME" x="113.76" y="102.4" size="1.778" layer="95"/><attribute name="VALUE" x="113.76" y="99.2" size="1.778" layer="96"/></instance>
<instance part="C3" gate="G$1" x="111.76" y="137.16" smashed="yes"><attribute name="NAME" x="113.76" y="137.96" size="1.778" layer="95"/><attribute name="VALUE" x="113.76" y="134.76" size="1.778" layer="96"/></instance>
<instance part="R3" gate="G$1" x="284.48" y="101.6" smashed="yes"><attribute name="NAME" x="280.67" y="103.4" size="1.778" layer="95"/><attribute name="VALUE" x="280.67" y="98" size="1.778" layer="96"/></instance>
<instance part="D1" gate="G$1" x="325.12" y="101.6" smashed="yes"><attribute name="NAME" x="321.31" y="103.4" size="1.778" layer="95"/><attribute name="VALUE" x="321.31" y="98" size="1.778" layer="96"/></instance>
<instance part="R4" gate="G$1" x="284.48" y="81.28" smashed="yes"><attribute name="NAME" x="280.67" y="83.08" size="1.778" layer="95"/><attribute name="VALUE" x="280.67" y="77.68" size="1.778" layer="96"/></instance>
<instance part="D2" gate="G$1" x="325.12" y="81.28" smashed="yes"><attribute name="NAME" x="321.31" y="83.08" size="1.778" layer="95"/><attribute name="VALUE" x="321.31" y="77.68" size="1.778" layer="96"/></instance>
<instance part="R5" gate="G$1" x="284.48" y="60.96" smashed="yes"><attribute name="NAME" x="280.67" y="62.76" size="1.778" layer="95"/><attribute name="VALUE" x="280.67" y="57.36" size="1.778" layer="96"/></instance>
<instance part="D3" gate="G$1" x="325.12" y="60.96" smashed="yes"><attribute name="NAME" x="321.31" y="62.76" size="1.778" layer="95"/><attribute name="VALUE" x="321.31" y="57.36" size="1.778" layer="96"/></instance>
<instance part="R6" gate="G$1" x="284.48" y="40.64" smashed="yes"><attribute name="NAME" x="280.67" y="42.44" size="1.778" layer="95"/><attribute name="VALUE" x="280.67" y="37.04" size="1.778" layer="96"/></instance>
<instance part="D4" gate="G$1" x="325.12" y="40.64" smashed="yes"><attribute name="NAME" x="321.31" y="42.44" size="1.778" layer="95"/><attribute name="VALUE" x="321.31" y="37.04" size="1.778" layer="96"/></instance>
<instance part="SW1" gate="G$1" x="284.48" y="15.24" smashed="yes"><attribute name="NAME" x="280.67" y="17.04" size="1.778" layer="95"/><attribute name="VALUE" x="280.67" y="11.64" size="1.778" layer="96"/></instance>
<instance part="JP1" gate="G$1" x="0" y="-25.4" smashed="yes"><attribute name="NAME" x="-3.81" y="-23.6" size="1.778" layer="95"/><attribute name="VALUE" x="-3.81" y="-29" size="1.778" layer="96"/></instance>
<instance part="JP2" gate="G$1" x="55.88" y="-25.4" smashed="yes"><attribute name="NAME" x="52.07" y="-23.6" size="1.778" layer="95"/><attribute name="VALUE" x="52.07" y="-29" size="1.778" layer="96"/></instance>
<instance part="JP3" gate="G$1" x="111.76" y="-25.4" smashed="yes"><attribute name="NAME" x="107.95" y="-23.6" size="1.778" layer="95"/><attribute name="VALUE" x="107.95" y="-29" size="1.778" layer="96"/></instance>
<instance part="JP4" gate="G$1" x="167.64" y="-25.4" smashed="yes"><attribute name="NAME" x="163.83" y="-23.6" size="1.778" layer="95"/><attribute name="VALUE" x="163.83" y="-29" size="1.778" layer="96"/></instance>
<instance part="JP5" gate="G$1" x="223.52" y="-25.4" smashed="yes"><attribute name="NAME" x="219.71" y="-23.6" size="1.778" layer="95"/><attribute name="VALUE" x="219.71" y="-29" size="1.778" layer="96"/></instance>
<instance part="JP6" gate="G$1" x="279.4" y="-25.4" smashed="yes"><attribute name="NAME" x="275.59" y="-23.6" size="1.778" layer="95"/><attribute name="VALUE" x="275.59" y="-29" size="1.778" layer="96"/></instance>
<instance part="JP7" gate="G$1" x="0" y="-40.64" smashed="yes"><attribute name="NAME" x="-3.81" y="-38.84" size="1.778" layer="95"/><attribute name="VALUE" x="-3.81" y="-44.24" size="1.778" layer="96"/></instance>
<instance part="JP8" gate="G$1" x="55.88" y="-40.64" smashed="yes"><attribute name="NAME" x="52.07" y="-38.84" size="1.778" layer="95"/><attribute name="VALUE" x="52.07" y="-44.24" size="1.778" layer="96"/></instance>
<instance part="JP9" gate="G$1" x="111.76" y="-40.64" smashed="yes"><attribute name="NAME" x="107.95" y="-38.84" size="1.778" layer="95"/><attribute name="VALUE" x="107.95" y="-44.24" size="1.778" layer="96"/></instance>
<instance part="JP10" gate="G$1" x="167.64" y="-40.64" smashed="yes"><attribute name="NAME" x="163.83" y="-38.84" size="1.778" layer="95"/><attribute name="VALUE" x="163.83" y="-44.24" size="1.778" layer="96"/></instance>
<instance part="JP11" gate="G$1" x="223.52" y="-40.64" smashed="yes"><attribute name="NAME" x="219.71" y="-38.84" size="1.778" layer="95"/><attribute name="VALUE" x="219.71" y="-44.24" size="1.778" layer="96"/></instance>
<instance part="JP12" gate="G$1" x="279.4" y="-40.64" smashed="yes"><attribute name="NAME" x="275.59" y="-38.84" size="1.778" layer="95"/><attribute name="VALUE" x="275.59" y="-44.24" size="1.778" layer="96"/></instance>
<instance part="JP13" gate="G$1" x="0" y="-55.88" smashed="yes"><attribute name="NAME" x="-3.81" y="-54.08" size="1.778" layer="95"/><attribute name="VALUE" x="-3.81" y="-59.48" size="1.778" layer="96"/></instance>
<instance part="JP14" gate="G$1" x="55.88" y="-55.88" smashed="yes"><attribute name="NAME" x="52.07" y="-54.08" size="1.778" layer="95"/><attribute name="VALUE" x="52.07" y="-59.48" size="1.778" layer="96"/></instance>
<instance part="JP15" gate="G$1" x="111.76" y="-55.88" smashed="yes"><attribute name="NAME" x="107.95" y="-54.08" size="1.778" layer="95"/><attribute name="VALUE" x="107.95" y="-59.48" size="1.778" layer="96"/></instance>
<instance part="JP16" gate="G$1" x="167.64" y="-55.88" smashed="yes"><attribute name="NAME" x="163.83" y="-54.08" size="1.778" layer="95"/><attribute name="VALUE" x="163.83" y="-59.48" size="1.778" layer="96"/></instance>
<instance part="JP17" gate="G$1" x="223.52" y="-55.88" smashed="yes"><attribute name="NAME" x="219.71" y="-54.08" size="1.778" layer="95"/><attribute name="VALUE" x="219.71" y="-59.48" size="1.778" layer="96"/></instance>
<instance part="JP18" gate="G$1" x="279.4" y="-55.88" smashed="yes"><attribute name="NAME" x="275.59" y="-54.08" size="1.778" layer="95"/><attribute name="VALUE" x="275.59" y="-59.48" size="1.778" layer="96"/></instance>
<instance part="JP19" gate="G$1" x="0" y="-71.12" smashed="yes"><attribute name="NAME" x="-3.81" y="-69.32" size="1.778" layer="95"/><attribute name="VALUE" x="-3.81" y="-74.72" size="1.778" layer="96"/></instance>
</instances>
<busses>
</busses>
<nets>
<net name="L_IN" class="1"><segment><pinref part="J3" gate="G$1" pin="1"/><wire x1="7.62" y1="182.88" x2="15.24" y2="182.88" width="0.1524" layer="91"/><label x="15.24" y="182.88" size="1.778" layer="95"/></segment><segment><pinref part="F1" gate="G$1" pin="1"/><wire x1="55.88" y1="182.88" x2="48.26" y2="182.88" width="0.1524" layer="91"/><label x="48.26" y="182.88" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="FASE" class="1"><segment><pinref part="F1" gate="G$1" pin="2"/><wire x1="66.04" y1="182.88" x2="73.66" y2="182.88" width="0.1524" layer="91"/><label x="73.66" y="182.88" size="1.778" layer="95"/></segment><segment><pinref part="J4" gate="G$1" pin="1"/><wire x1="7.62" y1="152.4" x2="15.24" y2="152.4" width="0.1524" layer="91"/><label x="15.24" y="152.4" size="1.778" layer="95"/></segment><segment><pinref part="J5" gate="G$1" pin="1"/><wire x1="7.62" y1="121.92" x2="15.24" y2="121.92" width="0.1524" layer="91"/><label x="15.24" y="121.92" size="1.778" layer="95"/></segment></net>
<net name="NEUTRO" class="1"><segment><pinref part="J3" gate="G$1" pin="2"/><wire x1="7.62" y1="180.34" x2="15.24" y2="180.34" width="0.1524" layer="91"/><label x="15.24" y="180.34" size="1.778" layer="95"/></segment><segment><pinref part="J4" gate="G$1" pin="2"/><wire x1="7.62" y1="149.86" x2="15.24" y2="149.86" width="0.1524" layer="91"/><label x="15.24" y="149.86" size="1.778" layer="95"/></segment><segment><pinref part="J5" gate="G$1" pin="2"/><wire x1="7.62" y1="119.38" x2="15.24" y2="119.38" width="0.1524" layer="91"/><label x="15.24" y="119.38" size="1.778" layer="95"/></segment></net>
<net name="5V" class="0"><segment><pinref part="U1" gate="G$1" pin="VIN"/><wire x1="147.32" y1="96.52" x2="139.7" y2="96.52" width="0.1524" layer="91"/><label x="139.7" y="96.52" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="U3" gate="G$1" pin="VCC"/><wire x1="12.7" y1="33.02" x2="20.32" y2="33.02" width="0.1524" layer="91"/><label x="20.32" y="33.02" size="1.778" layer="95"/></segment><segment><pinref part="J1" gate="G$1" pin="VCC"/><wire x1="271.78" y1="193.04" x2="264.16" y2="193.04" width="0.1524" layer="91"/><label x="264.16" y="193.04" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="J2" gate="G$1" pin="VCC"/><wire x1="271.78" y1="152.4" x2="264.16" y2="152.4" width="0.1524" layer="91"/><label x="264.16" y="152.4" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="C2" gate="G$1" pin="1"/><wire x1="111.76" y1="106.68" x2="111.76" y2="114.3" width="0.1524" layer="91"/><label x="111.76" y="114.3" size="1.778" layer="95" rot="R90"/></segment><segment><pinref part="C3" gate="G$1" pin="+"/><wire x1="111.76" y1="142.24" x2="111.76" y2="149.86" width="0.1524" layer="91"/><label x="111.76" y="149.86" size="1.778" layer="95" rot="R90"/></segment></net>
<net name="3V3" class="0"><segment><pinref part="U1" gate="G$1" pin="3V3"/><wire x1="147.32" y1="93.98" x2="139.7" y2="93.98" width="0.1524" layer="91"/><label x="139.7" y="93.98" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="U2" gate="G$1" pin="VCC"/><wire x1="12.7" y1="78.74" x2="20.32" y2="78.74" width="0.1524" layer="91"/><label x="20.32" y="78.74" size="1.778" layer="95"/></segment><segment><pinref part="C1" gate="G$1" pin="1"/><wire x1="76.2" y1="106.68" x2="76.2" y2="114.3" width="0.1524" layer="91"/><label x="76.2" y="114.3" size="1.778" layer="95" rot="R90"/></segment><segment><pinref part="JP19" gate="G$1" pin="1"/><wire x1="-5.08" y1="-71.12" x2="-12.7" y2="-71.12" width="0.1524" layer="91"/><label x="-12.7" y="-71.12" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP19" gate="G$1" pin="2"/><wire x1="5.08" y1="-71.12" x2="12.7" y2="-71.12" width="0.1524" layer="91"/><label x="12.7" y="-71.12" size="1.778" layer="95"/></segment></net>
<net name="GND" class="0"><segment><pinref part="U1" gate="G$1" pin="GND"/><wire x1="147.32" y1="91.44" x2="139.7" y2="91.44" width="0.1524" layer="91"/><label x="139.7" y="91.44" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="U2" gate="G$1" pin="GND"/><wire x1="12.7" y1="73.66" x2="20.32" y2="73.66" width="0.1524" layer="91"/><label x="20.32" y="73.66" size="1.778" layer="95"/></segment><segment><pinref part="U3" gate="G$1" pin="GND"/><wire x1="12.7" y1="27.94" x2="20.32" y2="27.94" width="0.1524" layer="91"/><label x="20.32" y="27.94" size="1.778" layer="95"/></segment><segment><pinref part="J1" gate="G$1" pin="GND"/><wire x1="271.78" y1="195.58" x2="264.16" y2="195.58" width="0.1524" layer="91"/><label x="264.16" y="195.58" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="J2" gate="G$1" pin="GND"/><wire x1="271.78" y1="149.86" x2="264.16" y2="149.86" width="0.1524" layer="91"/><label x="264.16" y="149.86" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="R2" gate="G$1" pin="2"/><wire x1="81.28" y1="20.32" x2="88.9" y2="20.32" width="0.1524" layer="91"/><label x="88.9" y="20.32" size="1.778" layer="95"/></segment><segment><pinref part="C1" gate="G$1" pin="2"/><wire x1="76.2" y1="96.52" x2="76.2" y2="88.9" width="0.1524" layer="91"/><label x="76.2" y="88.9" size="1.778" layer="95" rot="R270"/></segment><segment><pinref part="C2" gate="G$1" pin="2"/><wire x1="111.76" y1="96.52" x2="111.76" y2="88.9" width="0.1524" layer="91"/><label x="111.76" y="88.9" size="1.778" layer="95" rot="R270"/></segment><segment><pinref part="C3" gate="G$1" pin="-"/><wire x1="111.76" y1="132.08" x2="111.76" y2="124.46" width="0.1524" layer="91"/><label x="111.76" y="124.46" size="1.778" layer="95" rot="R270"/></segment><segment><pinref part="C4" gate="G$1" pin="2"/><wire x1="111.76" y1="60.96" x2="111.76" y2="53.34" width="0.1524" layer="91"/><label x="111.76" y="53.34" size="1.778" layer="95" rot="R270"/></segment><segment><pinref part="C5" gate="G$1" pin="2"/><wire x1="111.76" y1="25.4" x2="111.76" y2="17.78" width="0.1524" layer="91"/><label x="111.76" y="17.78" size="1.778" layer="95" rot="R270"/></segment><segment><pinref part="D1" gate="G$1" pin="K"/><wire x1="330.2" y1="101.6" x2="337.82" y2="101.6" width="0.1524" layer="91"/><label x="337.82" y="101.6" size="1.778" layer="95"/></segment><segment><pinref part="D2" gate="G$1" pin="K"/><wire x1="330.2" y1="81.28" x2="337.82" y2="81.28" width="0.1524" layer="91"/><label x="337.82" y="81.28" size="1.778" layer="95"/></segment><segment><pinref part="D3" gate="G$1" pin="K"/><wire x1="330.2" y1="60.96" x2="337.82" y2="60.96" width="0.1524" layer="91"/><label x="337.82" y="60.96" size="1.778" layer="95"/></segment><segment><pinref part="D4" gate="G$1" pin="K"/><wire x1="330.2" y1="40.64" x2="337.82" y2="40.64" width="0.1524" layer="91"/><label x="337.82" y="40.64" size="1.778" layer="95"/></segment><segment><pinref part="SW1" gate="G$1" pin="2"/><wire x1="289.56" y1="15.24" x2="297.18" y2="15.24" width="0.1524" layer="91"/><label x="297.18" y="15.24" size="1.778" layer="95"/></segment><segment><pinref part="JP13" gate="G$1" pin="1"/><wire x1="-5.08" y1="-55.88" x2="-12.7" y2="-55.88" width="0.1524" layer="91"/><label x="-12.7" y="-55.88" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP13" gate="G$1" pin="2"/><wire x1="5.08" y1="-55.88" x2="12.7" y2="-55.88" width="0.1524" layer="91"/><label x="12.7" y="-55.88" size="1.778" layer="95"/></segment><segment><pinref part="JP14" gate="G$1" pin="1"/><wire x1="50.8" y1="-55.88" x2="43.18" y2="-55.88" width="0.1524" layer="91"/><label x="43.18" y="-55.88" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP14" gate="G$1" pin="2"/><wire x1="60.96" y1="-55.88" x2="68.58" y2="-55.88" width="0.1524" layer="91"/><label x="68.58" y="-55.88" size="1.778" layer="95"/></segment><segment><pinref part="JP15" gate="G$1" pin="1"/><wire x1="106.68" y1="-55.88" x2="99.06" y2="-55.88" width="0.1524" layer="91"/><label x="99.06" y="-55.88" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP15" gate="G$1" pin="2"/><wire x1="116.84" y1="-55.88" x2="124.46" y2="-55.88" width="0.1524" layer="91"/><label x="124.46" y="-55.88" size="1.778" layer="95"/></segment><segment><pinref part="JP16" gate="G$1" pin="1"/><wire x1="162.56" y1="-55.88" x2="154.94" y2="-55.88" width="0.1524" layer="91"/><label x="154.94" y="-55.88" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP16" gate="G$1" pin="2"/><wire x1="172.72" y1="-55.88" x2="180.34" y2="-55.88" width="0.1524" layer="91"/><label x="180.34" y="-55.88" size="1.778" layer="95"/></segment></net>
<net name="V_SENSE" class="0"><segment><pinref part="U2" gate="G$1" pin="OUT"/><wire x1="12.7" y1="76.2" x2="20.32" y2="76.2" width="0.1524" layer="91"/><label x="20.32" y="76.2" size="1.778" layer="95"/></segment><segment><pinref part="U1" gate="G$1" pin="GPIO34"/><wire x1="147.32" y1="88.9" x2="139.7" y2="88.9" width="0.1524" layer="91"/><label x="139.7" y="88.9" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="C4" gate="G$1" pin="1"/><wire x1="111.76" y1="71.12" x2="111.76" y2="78.74" width="0.1524" layer="91"/><label x="111.76" y="78.74" size="1.778" layer="95" rot="R90"/></segment><segment><pinref part="JP1" gate="G$1" pin="1"/><wire x1="-5.08" y1="-25.4" x2="-12.7" y2="-25.4" width="0.1524" layer="91"/><label x="-12.7" y="-25.4" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP1" gate="G$1" pin="2"/><wire x1="5.08" y1="-25.4" x2="12.7" y2="-25.4" width="0.1524" layer="91"/><label x="12.7" y="-25.4" size="1.778" layer="95"/></segment></net>
<net name="I_RAW" class="0"><segment><pinref part="U3" gate="G$1" pin="OUT"/><wire x1="12.7" y1="30.48" x2="20.32" y2="30.48" width="0.1524" layer="91"/><label x="20.32" y="30.48" size="1.778" layer="95"/></segment><segment><pinref part="R1" gate="G$1" pin="1"/><wire x1="71.12" y1="50.8" x2="63.5" y2="50.8" width="0.1524" layer="91"/><label x="63.5" y="50.8" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="I_SENSE" class="0"><segment><pinref part="R1" gate="G$1" pin="2"/><wire x1="81.28" y1="50.8" x2="88.9" y2="50.8" width="0.1524" layer="91"/><label x="88.9" y="50.8" size="1.778" layer="95"/></segment><segment><pinref part="R2" gate="G$1" pin="1"/><wire x1="71.12" y1="20.32" x2="63.5" y2="20.32" width="0.1524" layer="91"/><label x="63.5" y="20.32" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="U1" gate="G$1" pin="GPIO35"/><wire x1="147.32" y1="86.36" x2="139.7" y2="86.36" width="0.1524" layer="91"/><label x="139.7" y="86.36" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="C5" gate="G$1" pin="1"/><wire x1="111.76" y1="35.56" x2="111.76" y2="43.18" width="0.1524" layer="91"/><label x="111.76" y="43.18" size="1.778" layer="95" rot="R90"/></segment></net>
<net name="SDA" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO21"/><wire x1="177.8" y1="96.52" x2="185.42" y2="96.52" width="0.1524" layer="91"/><label x="185.42" y="96.52" size="1.778" layer="95"/></segment><segment><pinref part="J1" gate="G$1" pin="SDA"/><wire x1="271.78" y1="190.5" x2="264.16" y2="190.5" width="0.1524" layer="91"/><label x="264.16" y="190.5" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP12" gate="G$1" pin="1"/><wire x1="274.32" y1="-40.64" x2="266.7" y2="-40.64" width="0.1524" layer="91"/><label x="266.7" y="-40.64" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP12" gate="G$1" pin="2"/><wire x1="284.48" y1="-40.64" x2="292.1" y2="-40.64" width="0.1524" layer="91"/><label x="292.1" y="-40.64" size="1.778" layer="95"/></segment></net>
<net name="SCL" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO22"/><wire x1="177.8" y1="93.98" x2="185.42" y2="93.98" width="0.1524" layer="91"/><label x="185.42" y="93.98" size="1.778" layer="95"/></segment><segment><pinref part="J1" gate="G$1" pin="SCL"/><wire x1="271.78" y1="187.96" x2="264.16" y2="187.96" width="0.1524" layer="91"/><label x="264.16" y="187.96" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP9" gate="G$1" pin="1"/><wire x1="106.68" y1="-40.64" x2="99.06" y2="-40.64" width="0.1524" layer="91"/><label x="99.06" y="-40.64" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP9" gate="G$1" pin="2"/><wire x1="116.84" y1="-40.64" x2="124.46" y2="-40.64" width="0.1524" layer="91"/><label x="124.46" y="-40.64" size="1.778" layer="95"/></segment><segment><pinref part="JP10" gate="G$1" pin="1"/><wire x1="162.56" y1="-40.64" x2="154.94" y2="-40.64" width="0.1524" layer="91"/><label x="154.94" y="-40.64" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP10" gate="G$1" pin="2"/><wire x1="172.72" y1="-40.64" x2="180.34" y2="-40.64" width="0.1524" layer="91"/><label x="180.34" y="-40.64" size="1.778" layer="95"/></segment><segment><pinref part="JP11" gate="G$1" pin="1"/><wire x1="218.44" y1="-40.64" x2="210.82" y2="-40.64" width="0.1524" layer="91"/><label x="210.82" y="-40.64" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP11" gate="G$1" pin="2"/><wire x1="228.6" y1="-40.64" x2="236.22" y2="-40.64" width="0.1524" layer="91"/><label x="236.22" y="-40.64" size="1.778" layer="95"/></segment></net>
<net name="LED1" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO25"/><wire x1="177.8" y1="91.44" x2="185.42" y2="91.44" width="0.1524" layer="91"/><label x="185.42" y="91.44" size="1.778" layer="95"/></segment><segment><pinref part="R3" gate="G$1" pin="1"/><wire x1="279.4" y1="101.6" x2="271.78" y2="101.6" width="0.1524" layer="91"/><label x="271.78" y="101.6" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP2" gate="G$1" pin="1"/><wire x1="50.8" y1="-25.4" x2="43.18" y2="-25.4" width="0.1524" layer="91"/><label x="43.18" y="-25.4" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP2" gate="G$1" pin="2"/><wire x1="60.96" y1="-25.4" x2="68.58" y2="-25.4" width="0.1524" layer="91"/><label x="68.58" y="-25.4" size="1.778" layer="95"/></segment><segment><pinref part="JP3" gate="G$1" pin="1"/><wire x1="106.68" y1="-25.4" x2="99.06" y2="-25.4" width="0.1524" layer="91"/><label x="99.06" y="-25.4" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP3" gate="G$1" pin="2"/><wire x1="116.84" y1="-25.4" x2="124.46" y2="-25.4" width="0.1524" layer="91"/><label x="124.46" y="-25.4" size="1.778" layer="95"/></segment><segment><pinref part="JP4" gate="G$1" pin="1"/><wire x1="162.56" y1="-25.4" x2="154.94" y2="-25.4" width="0.1524" layer="91"/><label x="154.94" y="-25.4" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP4" gate="G$1" pin="2"/><wire x1="172.72" y1="-25.4" x2="180.34" y2="-25.4" width="0.1524" layer="91"/><label x="180.34" y="-25.4" size="1.778" layer="95"/></segment></net>
<net name="LED1_A" class="0"><segment><pinref part="R3" gate="G$1" pin="2"/><wire x1="289.56" y1="101.6" x2="297.18" y2="101.6" width="0.1524" layer="91"/><label x="297.18" y="101.6" size="1.778" layer="95"/></segment><segment><pinref part="D1" gate="G$1" pin="A"/><wire x1="320.04" y1="101.6" x2="312.42" y2="101.6" width="0.1524" layer="91"/><label x="312.42" y="101.6" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="LED2" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO26"/><wire x1="177.8" y1="88.9" x2="185.42" y2="88.9" width="0.1524" layer="91"/><label x="185.42" y="88.9" size="1.778" layer="95"/></segment><segment><pinref part="R4" gate="G$1" pin="1"/><wire x1="279.4" y1="81.28" x2="271.78" y2="81.28" width="0.1524" layer="91"/><label x="271.78" y="81.28" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP7" gate="G$1" pin="1"/><wire x1="-5.08" y1="-40.64" x2="-12.7" y2="-40.64" width="0.1524" layer="91"/><label x="-12.7" y="-40.64" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP7" gate="G$1" pin="2"/><wire x1="5.08" y1="-40.64" x2="12.7" y2="-40.64" width="0.1524" layer="91"/><label x="12.7" y="-40.64" size="1.778" layer="95"/></segment><segment><pinref part="JP8" gate="G$1" pin="1"/><wire x1="50.8" y1="-40.64" x2="43.18" y2="-40.64" width="0.1524" layer="91"/><label x="43.18" y="-40.64" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP8" gate="G$1" pin="2"/><wire x1="60.96" y1="-40.64" x2="68.58" y2="-40.64" width="0.1524" layer="91"/><label x="68.58" y="-40.64" size="1.778" layer="95"/></segment></net>
<net name="LED2_A" class="0"><segment><pinref part="R4" gate="G$1" pin="2"/><wire x1="289.56" y1="81.28" x2="297.18" y2="81.28" width="0.1524" layer="91"/><label x="297.18" y="81.28" size="1.778" layer="95"/></segment><segment><pinref part="D2" gate="G$1" pin="A"/><wire x1="320.04" y1="81.28" x2="312.42" y2="81.28" width="0.1524" layer="91"/><label x="312.42" y="81.28" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="LED3" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO27"/><wire x1="177.8" y1="86.36" x2="185.42" y2="86.36" width="0.1524" layer="91"/><label x="185.42" y="86.36" size="1.778" layer="95"/></segment><segment><pinref part="R5" gate="G$1" pin="1"/><wire x1="279.4" y1="60.96" x2="271.78" y2="60.96" width="0.1524" layer="91"/><label x="271.78" y="60.96" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP17" gate="G$1" pin="1"/><wire x1="218.44" y1="-55.88" x2="210.82" y2="-55.88" width="0.1524" layer="91"/><label x="210.82" y="-55.88" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP17" gate="G$1" pin="2"/><wire x1="228.6" y1="-55.88" x2="236.22" y2="-55.88" width="0.1524" layer="91"/><label x="236.22" y="-55.88" size="1.778" layer="95"/></segment><segment><pinref part="JP18" gate="G$1" pin="1"/><wire x1="274.32" y1="-55.88" x2="266.7" y2="-55.88" width="0.1524" layer="91"/><label x="266.7" y="-55.88" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP18" gate="G$1" pin="2"/><wire x1="284.48" y1="-55.88" x2="292.1" y2="-55.88" width="0.1524" layer="91"/><label x="292.1" y="-55.88" size="1.778" layer="95"/></segment></net>
<net name="LED3_A" class="0"><segment><pinref part="R5" gate="G$1" pin="2"/><wire x1="289.56" y1="60.96" x2="297.18" y2="60.96" width="0.1524" layer="91"/><label x="297.18" y="60.96" size="1.778" layer="95"/></segment><segment><pinref part="D3" gate="G$1" pin="A"/><wire x1="320.04" y1="60.96" x2="312.42" y2="60.96" width="0.1524" layer="91"/><label x="312.42" y="60.96" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="LED4" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO14"/><wire x1="177.8" y1="83.82" x2="185.42" y2="83.82" width="0.1524" layer="91"/><label x="185.42" y="83.82" size="1.778" layer="95"/></segment><segment><pinref part="R6" gate="G$1" pin="1"/><wire x1="279.4" y1="40.64" x2="271.78" y2="40.64" width="0.1524" layer="91"/><label x="271.78" y="40.64" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP5" gate="G$1" pin="1"/><wire x1="218.44" y1="-25.4" x2="210.82" y2="-25.4" width="0.1524" layer="91"/><label x="210.82" y="-25.4" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP5" gate="G$1" pin="2"/><wire x1="228.6" y1="-25.4" x2="236.22" y2="-25.4" width="0.1524" layer="91"/><label x="236.22" y="-25.4" size="1.778" layer="95"/></segment><segment><pinref part="JP6" gate="G$1" pin="1"/><wire x1="274.32" y1="-25.4" x2="266.7" y2="-25.4" width="0.1524" layer="91"/><label x="266.7" y="-25.4" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="JP6" gate="G$1" pin="2"/><wire x1="284.48" y1="-25.4" x2="292.1" y2="-25.4" width="0.1524" layer="91"/><label x="292.1" y="-25.4" size="1.778" layer="95"/></segment></net>
<net name="LED4_A" class="0"><segment><pinref part="R6" gate="G$1" pin="2"/><wire x1="289.56" y1="40.64" x2="297.18" y2="40.64" width="0.1524" layer="91"/><label x="297.18" y="40.64" size="1.778" layer="95"/></segment><segment><pinref part="D4" gate="G$1" pin="A"/><wire x1="320.04" y1="40.64" x2="312.42" y2="40.64" width="0.1524" layer="91"/><label x="312.42" y="40.64" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="BTN" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO13"/><wire x1="147.32" y1="83.82" x2="139.7" y2="83.82" width="0.1524" layer="91"/><label x="139.7" y="83.82" size="1.778" layer="95" rot="R180"/></segment><segment><pinref part="SW1" gate="G$1" pin="1"/><wire x1="279.4" y1="15.24" x2="271.78" y2="15.24" width="0.1524" layer="91"/><label x="271.78" y="15.24" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="RELE1" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO16"/><wire x1="177.8" y1="81.28" x2="185.42" y2="81.28" width="0.1524" layer="91"/><label x="185.42" y="81.28" size="1.778" layer="95"/></segment><segment><pinref part="J2" gate="G$1" pin="IN1"/><wire x1="271.78" y1="147.32" x2="264.16" y2="147.32" width="0.1524" layer="91"/><label x="264.16" y="147.32" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="RELE2" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO17"/><wire x1="177.8" y1="78.74" x2="185.42" y2="78.74" width="0.1524" layer="91"/><label x="185.42" y="78.74" size="1.778" layer="95"/></segment><segment><pinref part="J2" gate="G$1" pin="IN2"/><wire x1="271.78" y1="144.78" x2="264.16" y2="144.78" width="0.1524" layer="91"/><label x="264.16" y="144.78" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="RELE3" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO18"/><wire x1="177.8" y1="76.2" x2="185.42" y2="76.2" width="0.1524" layer="91"/><label x="185.42" y="76.2" size="1.778" layer="95"/></segment><segment><pinref part="J2" gate="G$1" pin="IN3"/><wire x1="271.78" y1="142.24" x2="264.16" y2="142.24" width="0.1524" layer="91"/><label x="264.16" y="142.24" size="1.778" layer="95" rot="R180"/></segment></net>
<net name="RELE4" class="0"><segment><pinref part="U1" gate="G$1" pin="GPIO19"/><wire x1="177.8" y1="73.66" x2="185.42" y2="73.66" width="0.1524" layer="91"/><label x="185.42" y="73.66" size="1.778" layer="95"/></segment><segment><pinref part="J2" gate="G$1" pin="IN4"/><wire x1="271.78" y1="139.7" x2="264.16" y2="139.7" width="0.1524" layer="91"/><label x="264.16" y="139.7" size="1.778" layer="95" rot="R180"/></segment></net>
</nets>
</sheet>
</sheets>
</schematic>
</drawing>
</eagle>
