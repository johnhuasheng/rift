from sub import sub
sub('main.js',[("if (!code && !E.director.mode && !document.body.classList.contains('result')) pause(true);","if (!code && !E.director.mode && input.enabled) pause(true);")])
sub('core/Input.js',[("p?.catch?.(() => { this.canLock = false; }); } catch { this.canLock = false; }","p?.catch?.(() => { if (!this.ever) this.canLock = false; }); } catch { this.canLock = false; }"),
("this.locked = document.pointerLockElement === el; on(","this.locked = document.pointerLockElement === el; this.ever ||= this.locked; on("),
("() => { this.canLock = false; });\n    const T","() => { if (!this.ever) this.canLock = false; });\n    const T")])
