// Cutebot Pro. Protocol I2C basat en ELECFREAKS pxt-cutebot-pro 2.1.2.
let busError = false
function sendI2C(data: number[]) {
    let buf = pins.createBuffer(data.length)
    for (let i = 0; i < data.length; i++) buf[i] = data[i]
    if (pins.i2cWriteBuffer(16, buf)!=0) busError=true
    control.waitMicros(1000)
}
// The chassis can power up a little later than the USB-powered micro:bit.
// Retry only its read-only identification, never a movement.
for (let probe=0; probe<3; probe++) {
    busError=false
    sendI2C([153,21,1,0,0,0,136])
    if (!busError) break
    if (probe<2) basic.pause(80)
}
let bootError = busError
let legacy = !bootError && pins.i2cReadNumber(16, NumberFormat.UInt8LE) == 1
busError = false
function onBoard(op:string) {
    return "EPVNWabcdefgqTUJZ".indexOf(op)>=0
}
function boardOnly(code:string) {
    for (let i=0; i<code.length; i+=3) {
        if (!onBoard(code.charAt(i))) return false
    }
    return true
}
// A change of direction or speed must never renew the motion deadline.
let movingSince = -1
function wheels(l: number, r: number) {
    if (bootError) {
        if (l!=0 || r!=0) busError=true
        return
    }
    if (l==0 && r==0) movingSince=-1
    else if (movingSince<0) movingSince=input.runningTime()
    if (!legacy) {
        sendI2C([255,249,16,4,2,Math.abs(l),Math.abs(r),(l<0?1:0)+(r<0?2:0)])
    } else if (l == 0 && r == 0) {
        sendI2C([153,9,3,0,0,0,136])
    } else {
        sendI2C([153,1,1,l>0?1:0,Math.abs(l),0,136])
        sendI2C([153,1,2,r>0?1:0,Math.abs(r),0,136])
    }
}
let reading = 0
function nearWall(cm: number) {
    pins.setPull(DigitalPin.P8, PinPullMode.PullNone)
    pins.digitalWritePin(DigitalPin.P8,0)
    control.waitMicros(2)
    pins.digitalWritePin(DigitalPin.P8,1)
    control.waitMicros(10)
    pins.digitalWritePin(DigitalPin.P8,0)
    let pulse = pins.pulseIn(DigitalPin.P12,PulseValue.High,25000)
    reading = pulse > 0 ? Math.floor(pulse*17/96) : -1
    return pulse > 0 && pulse * 17 < 960 * cm
}
// Channel numbering and bit order follow trackbitChannelState.
function lineBits() {
    if (legacy) sendI2C([153,18,0,0,0,0,136])
    else sendI2C([255,249,96,1,0])
    let bits = pins.i2cReadNumber(16, NumberFormat.UInt8LE, !legacy)
    return bits
}
function lights(n: number) {
    // tens: both, left, right. Units: RGB bit mask.
    let side = Math.floor(n/10)
    let mask = n%10
    let r = (mask & 1) ? 255 : 0
    let g = (mask & 2) ? 255 : 0
    let b = (mask & 4) ? 255 : 0
    if (legacy) sendI2C([153,15,3-side,r,g,b,136])
    else sendI2C([255,249,32,4,side==0?2:side-1,r,g,b])
}
// A separate code per channel keeps each instruction three ASCII bytes.
function wheelValue(side: number, angle: boolean) {
    if (!legacy) {
        sendI2C([255,249,160,1,side+(angle?2:0)])
        if (angle) return pins.i2cReadNumber(16,NumberFormat.Int32LE,false)
        return pins.i2cReadNumber(16,NumberFormat.UInt8LE,false)
    }
    if (!angle) {
        sendI2C([153,5,side,0,0,0,136])
        return pins.i2cReadNumber(16,NumberFormat.UInt8LE,false)
    }
    sendI2C([153,22,0,0,0,0,136])
    let raw = 0
    for (let i=0;i<10;i++) {
        let v = pins.i2cReadNumber(16,NumberFormat.UInt8LE,false)
        if (i>=(side-1)*4 && i<side*4) raw=raw*256+v
        if (i==7+side && v==1) raw=-raw
    }
    return Math.floor(raw*360/1428+0.5)
}
function zeroWheels() {
    for (let side=1;side<=2;side++) {
        if (legacy) sendI2C([153,10,side,0,0,0,136])
        else sendI2C([255,249,80,1,side-1])
    }
}
let compassReady = false
let peakSound = 0
let listenSound = false
let lastShake = -1000
input.onGesture(Gesture.Shake,function(){lastShake=input.runningTime()})
function sense(op:string,n:number):boolean {
    if (op=="D") return nearWall(n)
    if (op=="C") {
        reading = lineBits() & 15
        return (reading & (1<<(n-1)))!=0
    }
    if (op=="a") {
        let peak=Math.max(peakSound,input.soundLevel())
        peakSound=0
        reading = Math.floor(peak*1000/255)
        return peak*100 >= n*255
    }
    if (op=="b") {
        let lightLevel = input.lightLevel()
        reading = Math.floor(lightLevel*1000/255)
        return lightLevel*100 >= n*255
    }
    if (op=="c") reading = input.temperature()
    if (op=="d") reading = Math.abs(input.rotation(Rotation.Pitch))
    if (op=="e") reading = Math.abs(input.rotation(Rotation.Roll))
    if (op=="f") reading = input.acceleration(Dimension.Strength)
    if (op=="g") {
        reading = compassReady ? input.compassHeading() : -1
        return compassReady && Math.floor(((reading+45)%360)/90)==n
    }
    if (op=="h") {
        reading = lineBits() & 15
        return reading==n
    }
    if (op=="i" || op=="j") reading = wheelValue(op=="i"?1:2,false)
    if (op=="k" || op=="l") reading = Math.abs(wheelValue(op=="k"?1:2,true))
    if (op=="f") return reading>=n*100
    if (op=="k" || op=="l") return reading>=n*10
    if ("cdeij".indexOf(op)>=0) return reading>=n
    let gray="mnop".indexOf(op)
    if (gray>=0) {
        if (legacy) sendI2C([153,17,gray+1,0,0,0,136])
        else sendI2C([255,249,96,2,2,gray])
        let level = pins.i2cReadNumber(16,NumberFormat.UInt8LE,false)
        reading = Math.floor(level*1000/255)
        return level*100>=255*n
    }
    if (op=="r") {
        let value = 0
        if (legacy) {
            sendI2C([153,20,0,0,0,0,136])
            value = pins.i2cReadNumber(16,NumberFormat.UInt8LE,false)
            sendI2C([153,20,1,0,0,0,136])
            value += 256*pins.i2cReadNumber(16,NumberFormat.UInt8LE,false)
        } else {
            sendI2C([255,249,96,1,1])
            let data = pins.i2cReadBuffer(16,2)
            value = data[0]*256+data[1]
        }
        reading = Math.abs(value-3000)
        return reading>=n*100
    }
    if (n==0) return input.buttonIsPressed(Button.A)
    if (n==1) return input.logoIsPressed()
    if (n==2) return input.runningTime()-lastShake<500
    if (n==3) return input.isGesture(Gesture.TiltLeft)
    if (n==4) return input.isGesture(Gesture.TiltRight)
    if (n==5) return input.isGesture(Gesture.ScreenUp)
    return input.isGesture(Gesture.ScreenDown)
}
const icons=["0000000000000000000000000","0101011111111110111000100","0000001010000001000101110","0010000110111110011000100","1000101010001000101010001","1111111111111111111111111"]
function picture(n:number) {
    for(let i=0;i<25;i++){
        if (icons[n].charAt(i)=="1") led.plot(i%5,Math.floor(i/5))
        else led.unplot(i%5,Math.floor(i/5))
    }
}
const notes=[262,294,330,349,392,440,494,523]
const tests="DCabcdefghijklmnopqr"
const servos="uvwx"
// Two onboard WS2812 pixels, separate from the I2C headlights.
// Use a modest brightness. Pixel order is electrical, not left/right.
let strip = pins.createBuffer(6)
function underglow(n:number) {
    let target=Math.floor(n/10)
    let rgb=n%10
    for(let i=0;i<2;i++) {
        if (target==0 || target==i+1) {
            strip[3*i]=(rgb&2)?32:0
            strip[3*i+1]=(rgb&1)?32:0
            strip[3*i+2]=(rgb&4)?32:0
        }
    }
    light.sendWS2812Buffer(strip,DigitalPin.P15)
}
function move(op: string, n: number) {
    if (op=="F") wheels(n,n)
    if (op=="B") wheels(-n,-n)
    if (op=="L") wheels(-n,n)
    if (op=="R") wheels(n,-n)
    if (op=="S") wheels(0,0)
    if (op=="G") wheels(Math.max(1,Math.floor(n/2)),n)
    if (op=="H") wheels(n,Math.max(1,Math.floor(n/2)))
}
function output(op: string, n: number) {
    if (op=="M") lights(n)
    if (op=="Y") underglow(n)
    if (op=="X") zeroWheels()
    if (op=="Q") lights(n)
    if (op=="E") picture(n)
    if (op=="P") led.plot(Math.floor(n/10),n%10)
    if (op=="V") music.setVolume(Math.floor(n*2.55))
    let port=servos.indexOf(op)+1
    if (port>0) {
        if (legacy) sendI2C([153,13,port,n*2,0,0,136])
        else sendI2C([255,249,64,2,port,n*2])
    }
}
// A downloaded HEX contains an optional, fixed-width program. Only its data
// slot changes. Validate it on boot and always wait for a press of A.
const preset = "BLAIBOT44[............................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................]END44"
function savedProgram(data:string) {
    let tail = data.indexOf(".")
    let code = tail < 0 ? data : data.substr(0,tail)
    if (!valid(code)) return ""
    return code
}
let program = ""
let incoming = ""
let receiving = false
let receivingUsb = false
let largeTransfer = false
let lastPart = 0
let liveUsb = false
function reply(s:string, byUsb:boolean) {
    if (byUsb) serial.writeString(s)
    else bluetooth.uartWriteString(s)
}
function liveReply(s:string) {
    reply(s,liveUsb)
}
function discardTransfer() {
    receiving = false
    incoming = ""
}
let running = false
let cancelRun = false
let started = 0
let runLimit = 30000
function outOfTime(now:number) {
    return now-started>=runLimit || (movingSince>=0 && now-movingSince>=30000)
}
// Connected mode keeps the autonomous program intact. Motor power is only
// applied during a bounded wait or note, never while waiting for the browser.
let live = false
let largeLive = false
let repeating = false
let lastBeat = 0
let liveUntil = 0
let liveTicks = 0
let lastIndex = -1
let activeId = ""
let liveMotion = "S"
let livePower = 0
let liveNote = false
let noteIndex = 0
// v4.1 adds pause-aware sessions. Legacy LIVE4 and button A keep their old semantics.
let pausable = false
let held = false
let heldAt = 0
let remaining = 0
function activeTime(now:number) {
    return (held ? heldAt : now)-started
}
function completeTimedBlock() {
    liveUntil=0
    wheels(0,0)
    if (liveNote) {
        music.stopAllSounds()
        peakSound=0
    }
    if (busError) finishLive("I2C")
    else if (live) liveReply("="+activeId+"\n")
}
function holdLive(now:number) {
    // At the deadline the block has completed. Confirm that before the pause.
    if (liveUntil && liveUntil<=now) completeTimedBlock()
    if (!live) return
    held=true
    heldAt=now
    remaining=liveUntil ? liveUntil-now : 0
    liveUntil=0
    wheels(0,0)
    music.stopAllSounds()
    // Keep an earlier clap for the next sensor block. Ignore the speaker.
    if (liveNote && remaining) peakSound=0
    if (busError) finishLive("I2C")
    else if (live) liveReply(remaining ? "HELD:"+activeId+":"+remaining+"\n" : "HELD\n")
}
function resumeLive(now:number) {
    started+=now-heldAt
    held=false
    if (remaining>0) {
        liveUntil=now+remaining
        remaining=0
        move(liveMotion,livePower)
        if (liveNote && live && !busError) music.ringTone(notes[noteIndex])
    }
    if (busError) finishLive("I2C")
    else if (live) liveReply("PLAY\n")
}
function finishLive(result:string) {
    if (!live) return
    live = false
    held = false
    pausable = false
    remaining = 0
    cancelRun = true
    liveUntil = 0
    wheels(0,0)
    music.stopAllSounds()
    listenSound = false
    running = false
    if (result.length) liveReply((busError ? "I2C" : result)+"\n")
}
// Independent cooperative deadline in addition to each instruction check.
basic.forever(function () {
    // The DAPLink serial bridge has no cable-unplug event.
    if (receiving && input.runningTime()-lastPart>=6000) discardTransfer()
    if (live) {
        let elapsed = input.runningTime()
        if (cancelRun || input.buttonIsPressed(Button.B)) finishLive("STOPPED")
        else if (activeTime(elapsed)>=(largeLive ? 240000 : 30000) || elapsed-lastBeat>=1000) finishLive("TIMEOUT")
        else if (!held && liveUntil && elapsed>=liveUntil) completeTimedBlock()
    } else if (running && !cancelRun && (input.buttonIsPressed(Button.B) || outOfTime(input.runningTime()))) {
        cancelRun = true
        wheels(0,0)
        music.stopAllSounds()
    }
    if (running && !held && listenSound && !cancelRun) peakSound=Math.max(peakSound,input.soundLevel())
    basic.pause(10)
})
// Only forward jumps accept extended two-letter distances. All hardware
// commands still take two decimal digits. AA means 100 instructions.
const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const digits="0123456789"
function argument(s:string,i:number) {
    let a=s.charAt(i+1)
    let b=s.charAt(i+2)
    if (digits.indexOf(a)>=0 && digits.indexOf(b)>=0) return parseInt(s.substr(i+1,2))
    if ("ITJU".indexOf(s.charAt(i))<0 || letters.indexOf(a)<0 || letters.indexOf(b)<0) return -1
    return 100+letters.indexOf(a)*26+letters.indexOf(b)
}
function valid(s: string, large:boolean=true) {
    if (!s.length || s.length % 3 != 0 || s.length > (large ? 1500 : 297)) return false
    let ticks = 0
    let pending = false
    let loop = -1
    let furthest = 0
    for (let i = 0; i < s.length; i+=3) {
        let op = s.charAt(i)
        if (("FBLRGHSWIMTJUENPVXQYZ"+tests+servos).indexOf(op)<0) return false
        let n = argument(s,i)
        if (n<0) return false
        // A single final forever stack. No jump from outside can enter
        // its body or skip the marker. There are no arbitrary back jumps.
        if (op=="Z") {
            if (!large || n!=0 || loop>=0 || i+3==s.length || furthest>i) return false
            loop=i
        }
        if (pending != (op=="T" || op=="U")) return false
        pending = tests.indexOf(op)>=0
        if ("abcdefijklmnopV".indexOf(op)>=0 && n<1) return false
        if ((op=="d"||op=="e") && n>90) return false
        if (op=="f" && n>20) return false
        if (op=="g" && n>3) return false
        if (op=="h" && n>15) return false
        if (op=="r" && (n<1 || n>30)) return false
        if (op=="q" && n>6) return false
        if (op=="E" && n>5) return false
        if (op=="P" && (n>44 || n%10>4)) return false
        if (op=="Q" && n>7) return false
        if (op=="X" && n!=0) return false
        if (servos.indexOf(op)>=0 && n>90) return false
        if (op=="N") {
            if (n>7) return false
            ticks+=2
        }
        if ("FBLRGH".indexOf(op)>=0 && (n<1 || n>60)) return false
        if (op=="S" && n!=0) return false
        if ((op=="M" || op=="Y") && (n>27 || n%10>7)) return false
        if (op=="D" && n<2) return false
        if (op=="C" && (n<1 || n>4)) return false
        if (op=="W") {
            ticks += n
            if (n<1) return false
        }
        if (ticks>(large ? 1200 : 290)) return false
        if ("ITJU".indexOf(op)>=0) {
            let end = i+3+n*3
            if (n<1 || end>s.length || (end<s.length && "TU".indexOf(s.charAt(end))>=0)) return false
            furthest=Math.max(furthest,end)
        }
    }
    if (pending) return false
    return true
}
wheels(0,0)
music.setBuiltInSpeakerEnabled(true)
pins.setAudioPinEnabled(false)
music.setVolume(90)
// Prime the LED light sensor before a program asks for its first value.
input.lightLevel()
program=savedProgram(preset.substr(10,1500))
if (program.length) led.plot(2,2)
bluetooth.startUartService()
bluetooth.onBluetoothDisconnected(function () {
    if (live && !liveUsb) finishLive("")
    if (receiving && !receivingUsb) discardTransfer()
})
bluetooth.onUartDataReceived("\n",function () {
    commandLine(bluetooth.uartReadUntil("\n"),false)
})
serial.setRxBufferSize(128)
serial.onDataReceived("\n",function () {
    commandLine(serial.readUntil("\n"),true)
})
// USB and Bluetooth use the same validated interpreter. Only the transport
// that opened a transfer or a live session can advance it or feed its timer.
function commandLine(line:string, byUsb:boolean) {
    // Echo a fresh challenge and the result of the boot probe. Never move,
    // change the stored program or refresh a live session's watchdog.
    if (line.length==10 && line.substr(0,2)=="B?") {
        reply("B44:"+line.substr(2,8)+":"+(bootError ? "0" : legacy ? "1" : "2")+"\n",byUsb)
        return
    }
    // A physical cable can request a stop even during a button-A run.
    // Echo a fresh request id only after the motor stop has been issued.
    if (byUsb && line.length==13 && line.substr(0,5)=="HALT:") {
        if (live) finishLive("STOPPED")
        else {
            cancelRun=true
            wheels(0,0)
            music.stopAllSounds()
        }
        discardTransfer()
        serial.writeString((busError ? "I2C:" : bootError ? "LOCAL:" : "HALTED:")+line.substr(5,8)+"\n")
        return
    }
    if ((live && byUsb!=liveUsb) || (receiving && byUsb!=receivingUsb)) {
        reply("BUSY\n",byUsb)
        return
    }
    if (line=="STOP4" && live) {
        finishLive("STOPPED")
        return
    }
    let mode=line.substr(0,6)=="LIVE5R" ? "5R" : line.substr(0,5)=="LIVE5" ? "5" : "4"
    let request="LIVE"+mode
    let interactive=line==request+"P" || line==request+"PC"
    if (line==request || line==request+"C" || interactive) {
        if (running || receiving) reply("BUSY\n",byUsb)
        else if (line.charAt(line.length-1)=="C" && !compassReady) reply("COMPASS\n",byUsb)
        else {
            liveUsb=byUsb
            busError=false
            wheels(0,0)
            if (busError) {
                reply("I2C\n",byUsb)
                return
            }
            cancelRun=false
            running=true
            largeLive=mode!="4"
            repeating=mode=="5R"
            pausable=interactive
            held=interactive
            remaining=0
            lastIndex=-1
            liveUntil=0
            liveTicks=0
            liveMotion="S"
            livePower=0
            listenSound=true
            peakSound=0
            picture(0)
            music.setVolume(90)
            started=input.runningTime()
            lastBeat=started
            heldAt=started
            live=true
            liveReply("READY"+mode+(pausable ? "P" : "")+(bootError ? "M\n" : "\n"))
        }
        return
    }
    if (live) {
        liveCommand(line)
        return
    }
    let begin=line=="BEGIN3" || line=="BEGIN4"
    if (running && begin) {
        reply("BUSY\n",byUsb)
        return
    }
    let ok = false
    if (!running) {
        if (begin) {
            receiving = true
            largeTransfer=line=="BEGIN4"
            receivingUsb = byUsb
            incoming = ""
            ok = true
        } else if (receiving && line.length>1 && line.length<=16 && line.charAt(0) == "+" && incoming.length+line.length<=(largeTransfer ? 1501 : 298)) {
            incoming += line.substr(1,line.length-1)
            ok = true
        } else if (receiving && line == "END"+incoming.length && valid(incoming,largeTransfer)) {
            if (bootError && !boardOnly(incoming)) {
                discardTransfer()
                reply("ROBOT\n",byUsb)
                return
            }
            program = incoming
            discardTransfer()
            ok = true
            led.plot(2,2)
        }
    }
    if (ok) lastPart=input.runningTime()
    else if (receiving) discardTransfer()
    reply(ok ? line+"\n" : "ERR\n",byUsb)
}
input.onButtonPressed(Button.B,function () {
    if (live) {
        finishLive("STOPPED")
        return
    }
    cancelRun = true
    wheels(0,0)
    music.stopAllSounds()
})
input.onButtonPressed(Button.A,function () {
    if (receiving || running || !program.length) return
    if (bootError && !boardOnly(program)) {
        picture(4)
        return
    }
    busError = false
    peakSound = 0
    listenSound = program.indexOf("a")>=0
    runLimit = valid(program,false) ? 30000 : 150000
    started = input.runningTime()
    running = true
    cancelRun = false
    if (program.indexOf("g")>=0 && !compassReady) {
        wheels(0,0)
        input.calibrateCompass()
        compassReady = true
        running = false
        return
    }
    picture(0)
    music.setVolume(90)
    let test = false
    let loop = -1
    for (let i=0; ; i+=3) {
        if (busError || cancelRun || input.buttonIsPressed(Button.B) || outOfTime(input.runningTime())) break
        if (i>=program.length) {
            if (loop<0) break
            // A malformed program cannot carry motor power into a new lap.
            if (movingSince>=0) {
                wheels(0,0)
                picture(4)
                break
            }
            started=input.runningTime()
            i=loop
            // Yield even for loops made entirely of lights and sensors.
            basic.pause(20)
            if (cancelRun || input.buttonIsPressed(Button.B)) break
        }
        let op = program.charAt(i)
        let n = argument(program,i)
        if (op=="Z") loop=i+3
        move(op,n)
        output(op,n)
        if (tests.indexOf(op)>=0) test=sense(op,n)
        if (op=="I" && !nearWall(20)) i+=3*n
        if (op=="J" || (op=="T" && !test) || (op=="U" && test)) i+=3*n
        if (op=="W" || op=="N") {
            if (op=="N") {
                music.ringTone(notes[n])
                n=2
            }
            let until = input.runningTime()+n*100
            while (!cancelRun && !input.buttonIsPressed(Button.B) && input.runningTime()<until && !outOfTime(input.runningTime())) basic.pause(15)
            if (op=="N") {
                music.stopAllSounds()
                peakSound=0
            }
        }
        basic.pause(5)
    }
    wheels(0,0)
    music.stopAllSounds()
    if (busError) {
        wheels(0,0)
        picture(4)
    }
    running = false
})


// One command at a time. Reject duplicate/out-of-order frames, unknown
// operations and jumps. The browser handles control flow from sensor replies.
function liveCommand(line:string) {
    let now=input.runningTime()
    if (cancelRun || input.buttonIsPressed(Button.B)) {
        finishLive("STOPPED")
        return
    }
    if (activeTime(now)>=(largeLive ? 240000 : 30000) || now-lastBeat>=1000) {
        finishLive("TIMEOUT")
        return
    }
    if (line=="!") {
        lastBeat=now
        let pulse="~"+activeTime(now)+":"+input.temperature()
        // Include the board's own countdown only while a timed order runs.
        // The id lets the browser ignore late updates from a previous block.
        if (pausable && liveUntil>now) pulse+=":"+activeId+":"+(liveUntil-now)
        liveReply(pulse+"\n")
        return
    }
    if (pausable && line=="PAUSE4" && !held) {
        lastBeat=now
        holdLive(now)
        return
    }
    if (pausable && line=="RESUME4" && held) {
        lastBeat=now
        resumeLive(now)
        return
    }
    if (line=="DONE4" && !liveUntil && !remaining && lastIndex>=0) {
        finishLive("DONE")
        return
    }
    // Reset sequence numbers only after a confirmed, stationary lap.
    // A held session stays held, including across this boundary.
    if (line=="AGAIN5" && repeating && !liveUntil && !remaining && lastIndex>=0 && liveMotion=="S") {
        lastBeat=now
        started=held ? heldAt : now
        lastIndex=-1
        liveTicks=0
        liveReply("NEXT5\n")
        return
    }
    let width=largeLive ? 3 : 2
    if (held || liveUntil || line.length!=width+4 || line.charAt(0)!=":" ||
        digits.indexOf(line.charAt(1))<0 || digits.indexOf(line.charAt(2))<0 || (largeLive && digits.indexOf(line.charAt(3))<0)) {
        finishLive("ERR")
        return
    }
    let id=line.substr(1,width)
    let pos=parseInt(id)
    let cmd=line.substr(1+width,3)
    let op=cmd.charAt(0)
    let n=parseInt(cmd.substr(1,2))
    let sensor=tests.indexOf(op)>=0
    if (pos<=lastIndex || pos>=(largeLive ? 500 : 99) || "ITJUZ".indexOf(op)>=0 ||
        !valid(sensor ? cmd+"T01S00" : cmd) || (op=="g" && !compassReady)) {
        finishLive("ERR")
        return
    }
    if (bootError && !onBoard(op)) {
        finishLive("ROBOT")
        return
    }
    lastIndex=pos
    lastBeat=now
    activeId=id
    let response="="+id
    if ("FBLRGHS".indexOf(op)>=0) {
        liveMotion=op
        livePower=n
        if (op=="S") wheels(0,0)
    } else if (sensor) {
        let result=sense(op,n)
        if (op=="q") reading=result ? 1 : 0
        response+=":"+(result ? "1" : "0")+":"+reading
    } else if (op=="W" || op=="N") {
        liveNote=op=="N"
        noteIndex=n
        let ticks=liveNote ? 2 : n
        liveTicks+=ticks
        if (liveTicks>(largeLive ? 1200 : 290)) {
            finishLive("ERR")
            return
        }
        liveUntil=input.runningTime()+ticks*100
        move(liveMotion,livePower)
        if (liveNote && !busError && live) music.ringTone(notes[n])
        response="@"+id
    } else output(op,n)
    if (busError) finishLive("I2C")
    else if (live) liveReply(response+"\n")
}
