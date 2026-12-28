(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-iPT7dm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-iPT7dm/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio2) {
            var self = this || Howler3;
            if (audio2._unlocked) {
              self._html5AudioPool.push(audio2);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    initialized = false;
    bgmStarted = false;
    muted = false;
    init() {
      if (this.initialized) return;
      this.initialized = true;
      import_howler.Howler.autoUnlock = false;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_river.mp3"],
        loop: true,
        volume: 0.38,
        preload: true
      });
      const defs = {
        boing: { src: "assets/audio/sfx_boing.wav", volume: 0.52 },
        land: { src: "assets/audio/sfx_land.wav", volume: 0.42 },
        splash: { src: "assets/audio/sfx_splash.wav", volume: 0.65 },
        crack: { src: "assets/audio/sfx_crack.wav", volume: 0.72 },
        goldenfly: { src: "assets/audio/sfx_goldenfly.wav", volume: 0.6 },
        waterfall: { src: "assets/audio/sfx_waterfall.wav", volume: 0.68 },
        thunder: { src: "assets/audio/sfx_thunder.wav", volume: 0.42 },
        rustle: { src: "assets/audio/sfx_rustle.wav", volume: 0.34 },
        click: { src: "assets/audio/sfx_click.wav", volume: 0.48 },
        gameover: { src: "assets/audio/sfx_gameover.wav", volume: 0.58 }
      };
      for (const [key, cfg] of Object.entries(defs)) {
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.src],
          volume: cfg.volume,
          preload: true
        });
      }
      import_howler.Howler.mute(this.muted);
    }
    unlockAndStartBgm() {
      if (!this.initialized) this.init();
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
        if (this.bgm && !this.bgmStarted) {
          this.bgmStarted = true;
          this.bgm.play();
        }
      } catch {
      }
    }
    play(name, rateVariation = 0) {
      if (!this.initialized || this.muted) return;
      const sound = this.sfx[name];
      if (!sound) return;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
        const id = sound.play();
        if (rateVariation > 0) {
          const rate = 1 + (Math.random() * 2 - 1) * rateVariation;
          sound.rate(rate, id);
        }
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };
  var audio = new AudioManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      const loadingText = this.add.text(width / 2, height / 2, "Loading Leap Frog River...", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "22px",
        color: "#b8f2e6"
      }).setOrigin(0.5);
      this.load.on("complete", () => {
        loadingText.destroy();
      });
      this.load.image("river_water", "assets/backgrounds/river_water.png");
      this.load.image("bank_left", "assets/backgrounds/bank_left.png");
      this.load.image("heart_leaf", "assets/sprites/heart_leaf.png");
      this.load.spritesheet("lily_pads", "assets/sprites/lily_pads_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("frog_jump", "assets/sprites/frog_jump_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("goldenfly_fly", "assets/sprites/goldenfly_fly_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.createEffectTextures();
      audio.init();
      if (!this.anims.exists("goldenfly_hover")) {
        this.anims.create({
          key: "goldenfly_hover",
          frames: this.anims.generateFrameNumbers("goldenfly_fly", { start: 0, end: 11 }),
          frameRate: 14,
          repeat: -1
        });
      }
      const startNext = () => {
        this.scene.start("GameScene");
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startNext);
      } else {
        startNext();
      }
    }
    createEffectTextures() {
      if (!this.textures.exists("water_drop")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(12515583, 0.95);
        g.fillCircle(8, 8, 6);
        g.fillStyle(16777215, 0.9);
        g.fillCircle(6, 6, 2.5);
        g.generateTexture("water_drop", 16, 16);
        g.destroy();
      }
      if (!this.textures.exists("gold_sparkle")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16769385, 1);
        g.fillCircle(8, 8, 5);
        g.fillStyle(16777215, 0.95);
        g.fillCircle(8, 8, 2.5);
        g.generateTexture("gold_sparkle", 16, 16);
        g.destroy();
      }
      if (!this.textures.exists("foam_puff")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(15268863, 0.85);
        g.fillCircle(16, 16, 14);
        g.fillStyle(16777215, 0.9);
        g.fillCircle(13, 13, 8);
        g.generateTexture("foam_puff", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("glow_ring")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.lineStyle(5, 8322280, 0.95);
        g.strokeCircle(64, 64, 52);
        g.lineStyle(2.5, 16774064, 0.8);
        g.strokeCircle(64, 64, 42);
        g.generateTexture("glow_ring", 128, 128);
        g.destroy();
      }
      if (!this.textures.exists("leaf_shard")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(8163128, 1);
        g.beginPath();
        g.moveTo(4, 18);
        g.lineTo(14, 3);
        g.lineTo(26, 12);
        g.lineTo(18, 25);
        g.closePath();
        g.fillPath();
        g.lineStyle(2, 3878162, 0.95);
        g.strokePath();
        g.generateTexture("leaf_shard", 30, 30);
        g.destroy();
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var HIGH_SCORE_KEY = "lfr_high_score";
  var MUTED_KEY = "lfr_muted";
  function getLocalFallback(key, defaultValue) {
    if (memoryStore.has(key)) {
      return memoryStore.get(key);
    }
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        memoryStore.set(key, parsed);
        return parsed;
      }
    } catch {
    }
    return defaultValue;
  }
  function setLocalFallback(key, value) {
    memoryStore.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function loadBestScore() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const val = await Promise.race([
          storage.get(HIGH_SCORE_KEY, 0),
          new Promise((resolve) => setTimeout(() => resolve(0), 600))
        ]);
        return typeof val === "number" && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
      } catch {
        return 0;
      }
    }
    const local = getLocalFallback(HIGH_SCORE_KEY, 0);
    return typeof local === "number" && Number.isFinite(local) && local > 0 ? Math.floor(local) : 0;
  }
  function saveBestScore(score) {
    const clean = Number.isFinite(score) && score > 0 ? Math.floor(score) : 0;
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(HIGH_SCORE_KEY, clean).catch(() => {
      });
    } else {
      setLocalFallback(HIGH_SCORE_KEY, clean);
    }
  }
  async function loadMutedSetting() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const val = await Promise.race([
          storage.get(MUTED_KEY, false),
          new Promise((resolve) => setTimeout(() => resolve(false), 600))
        ]);
        return Boolean(val);
      } catch {
        return false;
      }
    }
    return Boolean(getLocalFallback(MUTED_KEY, false));
  }
  function saveMutedSetting(muted) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(MUTED_KEY, muted).catch(() => {
      });
    } else {
      setLocalFallback(MUTED_KEY, muted);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (!storage?.onAutoSave) {
      return () => {
      };
    }
    return storage.onAutoSave(
      () => {
        const snap = getSnapshot();
        return {
          [HIGH_SCORE_KEY]: Math.max(0, Math.floor(snap.highScore)),
          [MUTED_KEY]: Boolean(snap.muted)
        };
      },
      { intervalMs: 15e3 }
    );
  }

  // src/scenes/GameScene.ts
  var MAX_LIVES = 3;
  var COLS = 4;
  var WATERFALL_INTERVAL = 25;
  var FREEZE_DURATION = 5;
  var BROKEN_PAD_SCORE_THRESHOLD = 4e3;
  var GameScene = class extends import_phaser2.default.Scene {
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    riverLeft = 360;
    riverRight = 920;
    riverWidth = 560;
    colSpacing = 128;
    rowSpacing = 114;
    frogAnchorY = 500;
    padScale = 0.44;
    frogScale = 0.34;
    // Game state
    screen = "title";
    score = 0;
    bestScore = 0;
    lives = MAX_LIVES;
    tier = 1;
    hops = 0;
    streak = 0;
    goldenflies = 0;
    freezeRemaining = 0;
    brokenPadsAnnounced = false;
    paused = false;
    // World scroll & frog state
    worldY = 0;
    targetWorldY = 0;
    currentRowIndex = 0;
    frogCol = 1;
    activeHop = null;
    bufferedDir = null;
    splashTimer = 0;
    invulnTimer = 0;
    graceTimer = 0;
    startCooldown = 0;
    riverScrollOffset = 0;
    bankScrollOffset = 0;
    // Entities
    pads = [];
    highestRowSpawned = -1;
    lastTargetCol = 1;
    // Background & environment
    waterTile;
    leftBankFill;
    rightBankFill;
    leftBankTile;
    rightBankTile;
    stormTint;
    lightningOverlay;
    rainGraphics;
    rippleGraphics;
    rainDrops = [];
    surfaceRipples = [];
    lightningTimer = 8;
    lightningFlash = 0;
    // Player visuals
    frogShadow;
    frogSprite;
    // HUD & Overlays
    hudContainer;
    livesContainer;
    livesBg;
    heartIcons = [];
    scoreBg;
    scoreText;
    bestHudText;
    tierBadgeBg;
    tierBadgeText;
    freezeBadge;
    freezeBarFill;
    freezeLabel;
    muteBtn;
    muteBg;
    muteText;
    tapHintsContainer;
    leftHintText;
    rightHintText;
    titleOverlay;
    titleBestText;
    gameOverOverlay;
    goScoreText;
    goBestText;
    goDetailsText;
    goNewBestBadge;
    // Input & lifecycle
    prevGamepadLeft = false;
    prevGamepadRight = false;
    prevGamepadConfirm = false;
    unsubscribeAutoSave = null;
    resizeHandler = null;
    constructor() {
      super("GameScene");
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.lives = MAX_LIVES;
      this.tier = 1;
      this.hops = 0;
      this.streak = 0;
      this.goldenflies = 0;
      this.freezeRemaining = 0;
      this.brokenPadsAnnounced = false;
      this.paused = false;
      this.worldY = 0;
      this.targetWorldY = 0;
      this.currentRowIndex = 0;
      this.frogCol = 1;
      this.activeHop = null;
      this.bufferedDir = null;
      this.splashTimer = 0;
      this.invulnTimer = 0;
      this.graceTimer = 0;
      this.pads = [];
      this.highestRowSpawned = -1;
      this.lastTargetCol = 1;
      this.rainDrops = [];
      this.surfaceRipples = [];
      this.lightningTimer = 7.5;
      this.lightningFlash = 0;
    }
    create() {
      this.computeLayoutMetrics(this.scale.width, this.scale.height);
      this.createEnvironment();
      this.createFrog();
      this.spawnInitialRiver();
      this.createHud();
      this.createTitleOverlay();
      this.createGameOverOverlay();
      this.bindInputs();
      this.applyLayout();
      this.syncHud();
      loadBestScore().then((val) => {
        if (val > this.bestScore) {
          this.bestScore = val;
          this.syncHud();
          this.updateTitleBest();
        }
      });
      loadMutedSetting().then((muted) => {
        audio.setMuted(muted);
        this.updateMuteButton();
      });
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        highScore: Math.max(this.bestScore, this.score),
        muted: audio.isMuted()
      }));
      this.resizeHandler = (gameSize) => {
        this.computeLayoutMetrics(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      this.registerWindowGameHandle();
    }
    computeLayoutMetrics(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(400, h);
      const isPortrait = this.viewH > this.viewW * 1.05;
      this.riverWidth = isPortrait ? import_phaser2.default.Math.Clamp(this.viewW * 0.82, 290, 500) : import_phaser2.default.Math.Clamp(this.viewW * 0.52, 420, 580);
      this.riverLeft = (this.viewW - this.riverWidth) / 2;
      this.riverRight = this.riverLeft + this.riverWidth;
      this.colSpacing = this.riverWidth / (COLS + 0.35);
      this.rowSpacing = import_phaser2.default.Math.Clamp(this.viewH * 0.165, 92, 128);
      this.frogAnchorY = this.viewH * 0.71;
      const desiredPadPx = import_phaser2.default.Math.Clamp(this.colSpacing * 0.86, 78, 118);
      this.padScale = desiredPadPx / 256;
      this.frogScale = desiredPadPx * 0.62 / 209;
    }
    colToX(col) {
      const centerCol = (COLS - 1) / 2;
      return this.viewW / 2 + (col - centerCol) * this.colSpacing;
    }
    rowToScreenY(rowIndex) {
      return this.frogAnchorY - (rowIndex * this.rowSpacing - this.worldY);
    }
    createEnvironment() {
      this.waterTile = this.add.tileSprite(0, 0, this.viewW, this.viewH, "river_water").setOrigin(0, 0).setDepth(0);
      this.stormTint = this.add.rectangle(0, 0, this.viewW, this.viewH, 400164, 0.24).setOrigin(0, 0).setDepth(1);
      this.rippleGraphics = this.add.graphics().setDepth(3);
      this.leftBankFill = this.add.rectangle(0, 0, 100, this.viewH, 734010, 1).setOrigin(0, 0).setDepth(4);
      this.rightBankFill = this.add.rectangle(this.viewW, 0, 100, this.viewH, 734010, 1).setOrigin(1, 0).setDepth(4);
      this.leftBankTile = this.add.tileSprite(0, 0, 320, this.viewH, "bank_left").setOrigin(0, 0).setDepth(5);
      this.rightBankTile = this.add.tileSprite(this.viewW, 0, 320, this.viewH, "bank_left").setOrigin(0, 0).setFlipX(true).setDepth(5);
      this.rainGraphics = this.add.graphics().setDepth(40);
      for (let i = 0; i < 65; i++) {
        this.rainDrops.push({
          x: Math.random() * this.viewW,
          y: Math.random() * this.viewH,
          len: 14 + Math.random() * 18,
          speed: 620 + Math.random() * 340,
          alpha: 0.18 + Math.random() * 0.28
        });
      }
      this.lightningOverlay = this.add.rectangle(0, 0, this.viewW, this.viewH, 14677759, 0).setOrigin(0, 0).setDepth(42);
    }
    createFrog() {
      this.frogShadow = this.add.ellipse(0, 0, 56, 36, 201239, 0.42).setDepth(24);
      this.frogSprite = this.add.sprite(0, 0, "frog_jump", 0).setOrigin(0.5, 0.78).setScale(this.frogScale).setDepth(26);
    }
    spawnInitialRiver() {
      this.clearPads();
      this.highestRowSpawned = -1;
      this.currentRowIndex = 0;
      this.frogCol = 1;
      this.lastTargetCol = 1;
      this.worldY = 0;
      this.targetWorldY = 0;
      for (let r = 0; r <= 10; r++) {
        this.spawnRow(r, r <= 5);
      }
      this.positionFrogOnCurrentPad();
    }
    clearPads() {
      for (const p of this.pads) {
        p.sprite.destroy();
        p.shadow.destroy();
        p.ripple.destroy();
        p.brokenDecoy?.sprite.destroy();
        p.brokenDecoy?.shadow.destroy();
        p.flySprite?.destroy();
        p.flyGlow?.destroy();
        p.waterfallGroup?.destroy();
      }
      this.pads = [];
    }
    spawnRow(rowIndex, immediateSettle = false) {
      const prevTargetCol = this.lastTargetCol;
      let targetCol;
      if (rowIndex === 0) {
        targetCol = 1;
      } else {
        const prev = this.lastTargetCol;
        if (prev <= 0) {
          targetCol = 1;
        } else if (prev >= COLS - 1) {
          targetCol = COLS - 2;
        } else {
          targetCol = Math.random() < 0.5 ? prev - 1 : prev + 1;
        }
      }
      const rowTier = 1 + Math.floor(rowIndex / WATERFALL_INTERVAL);
      const isWaterfall = rowIndex > 0 && rowIndex % WATERFALL_INTERVAL === 0;
      const drifterChance = rowIndex < 5 || isWaterfall ? 0 : Math.min(0.45, 0.16 + (rowTier - 1) * 0.08 + Math.min(0.12, rowIndex * 2e-3));
      const canDriftOpposite = rowIndex > 0 && prevTargetCol > 0 && prevTargetCol < COLS - 1 && Math.random() < drifterChance;
      const variant = canDriftOpposite ? "drifter" : Math.random() < 0.25 ? "lotus" : "normal";
      const frameIndex = variant === "drifter" ? 2 : variant === "lotus" ? 1 : 0;
      let startCol = targetCol;
      if (canDriftOpposite) {
        startCol = targetCol < prevTargetCol ? prevTargetCol + 1 : prevTargetCol - 1;
      }
      const screenY = this.rowToScreenY(rowIndex);
      const shadow = this.add.ellipse(this.colToX(startCol) + 5, screenY + 7, 108, 96, 267548, 0.36).setDepth(10);
      const ripple = this.add.image(this.colToX(targetCol), screenY, "glow_ring").setDepth(9).setAlpha(0).setScale(0.7);
      const sprite = this.add.sprite(this.colToX(startCol), screenY, "lily_pads", frameIndex).setDepth(12).setScale(this.padScale).setRotation((Math.random() - 0.5) * 0.6);
      const hasGoldenfly = rowIndex >= 3 && Math.random() < 0.18;
      let flySprite;
      let flyGlow;
      if (hasGoldenfly) {
        flyGlow = this.add.circle(this.colToX(startCol), screenY - 12, 26, 16767065, 0.28).setDepth(18);
        flySprite = this.add.sprite(this.colToX(startCol), screenY - 14, "goldenfly_fly", 0).setDepth(20).setScale(0.24);
        flySprite.play("goldenfly_hover");
      }
      let waterfallGroup;
      if (isWaterfall) {
        waterfallGroup = this.createWaterfallBand(screenY);
      }
      const inFromSide = targetCol <= 1 ? -0.9 : 0.9;
      const initialDriftState = immediateSettle ? canDriftOpposite ? "waiting_drift" : "settled" : "incoming";
      const pad = {
        rowIndex,
        prevTargetCol,
        startCol,
        targetCol,
        visualCol: initialDriftState === "incoming" ? startCol + inFromSide : startCol,
        variant,
        driftState: initialDriftState,
        driftTimer: 0,
        inProgress: immediateSettle ? 1 : 0,
        inStartCol: startCol + inFromSide,
        inOffsetY: immediateSettle ? 0 : -44,
        hasGoldenfly,
        goldenflyCollected: false,
        isWaterfall,
        waterfallTriggered: false,
        dipAmount: 0,
        baseRotation: sprite.rotation,
        bobPhase: Math.random() * Math.PI * 2,
        sprite,
        shadow,
        ripple,
        flySprite,
        flyGlow,
        waterfallGroup
      };
      if (this.score >= BROKEN_PAD_SCORE_THRESHOLD && rowIndex > 0 && !canDriftOpposite && prevTargetCol > 0 && prevTargetCol < COLS - 1) {
        const brokenCol = targetCol < prevTargetCol ? prevTargetCol + 1 : prevTargetCol - 1;
        const brokenChance = Math.min(
          0.85,
          0.72 + Math.max(0, this.score - BROKEN_PAD_SCORE_THRESHOLD) * 4e-5
        );
        if (Math.random() < brokenChance) {
          this.attachBrokenDecoy(pad, brokenCol, immediateSettle);
        }
      }
      this.pads.push(pad);
      this.highestRowSpawned = rowIndex;
      this.lastTargetCol = targetCol;
    }
    attachBrokenDecoy(pad, brokenCol, settled) {
      if (pad.brokenDecoy) return;
      const screenY = this.rowToScreenY(pad.rowIndex);
      const inFromSide = brokenCol <= 1 ? -0.9 : 0.9;
      const startVisualCol = settled ? brokenCol : brokenCol + inFromSide;
      const shadow = this.add.ellipse(this.colToX(startVisualCol) + 5, screenY + 7, 102, 90, 267548, 0.3).setDepth(10);
      const baseRotation = (Math.random() - 0.5) * 0.9;
      const sprite = this.add.sprite(this.colToX(startVisualCol), screenY, "lily_pads", 3).setDepth(11).setScale(this.padScale).setRotation(baseRotation);
      pad.brokenDecoy = {
        col: brokenCol,
        visualCol: startVisualCol,
        inStartCol: brokenCol + inFromSide,
        baseRotation,
        wobblePhase: Math.random() * Math.PI * 2,
        broken: false,
        sprite,
        shadow
      };
    }
    populateUpcomingBrokenPads() {
      for (const p of this.pads) {
        if (p.rowIndex >= this.currentRowIndex + 1 && !p.brokenDecoy && p.variant !== "drifter" && p.prevTargetCol > 0 && p.prevTargetCol < COLS - 1) {
          const brokenCol = p.targetCol < p.prevTargetCol ? p.prevTargetCol + 1 : p.prevTargetCol - 1;
          const settled = p.driftState !== "incoming";
          this.attachBrokenDecoy(p, brokenCol, settled);
        }
      }
    }
    createWaterfallBand(y) {
      const container = this.add.container(this.viewW / 2, y).setDepth(7);
      const bandW = this.riverWidth + 36;
      const foamBar = this.add.rectangle(0, 0, bandW, 38, 12514815, 0.36);
      const foamCore = this.add.rectangle(0, 0, bandW, 14, 16777215, 0.65);
      container.add([foamBar, foamCore]);
      const puffs = 10;
      for (let i = 0; i < puffs; i++) {
        const px = -bandW / 2 + (i + 0.5) * (bandW / puffs);
        const puff = this.add.image(px, (i % 2 === 0 ? -1 : 1) * 7, "foam_puff").setScale(0.9 + i % 3 * 0.2).setAlpha(0.75);
        container.add(puff);
      }
      const label = this.add.text(0, -28, "\u25BC WATERFALL DROP \u25BC", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "15px",
        color: "#e8fbff",
        stroke: "#0a3a4a",
        strokeThickness: 4
      }).setOrigin(0.5);
      container.add(label);
      return container;
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(60);
      this.livesContainer = this.add.container(18, 18);
      this.livesBg = this.add.graphics();
      this.livesContainer.add(this.livesBg);
      this.heartIcons = [];
      for (let i = 0; i < MAX_LIVES; i++) {
        const icon = this.add.image(26 + i * 36, 22, "heart_leaf").setScale(0.145).setOrigin(0.5);
        this.heartIcons.push(icon);
        this.livesContainer.add(icon);
      }
      this.drawPill(this.livesBg, 0, 0, 124, 44, 22, 467756, 0.82, 4113576);
      this.hudContainer.add(this.livesContainer);
      this.scoreBg = this.add.graphics();
      this.hudContainer.add(this.scoreBg);
      this.scoreText = this.add.text(0, 0, "0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "34px",
        color: "#ffffff",
        stroke: "#062029",
        strokeThickness: 6
      }).setOrigin(0.5, 0);
      this.bestHudText = this.add.text(0, 0, "BEST 0", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#9cebd9",
        stroke: "#062029",
        strokeThickness: 3
      }).setOrigin(0.5, 0);
      this.tierBadgeBg = this.add.graphics();
      this.tierBadgeText = this.add.text(0, 0, "TIER 1", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "13px",
        color: "#ffe57f"
      }).setOrigin(0.5, 0.5);
      this.hudContainer.add([this.scoreText, this.bestHudText, this.tierBadgeBg, this.tierBadgeText]);
      this.freezeBadge = this.add.container(0, 0).setVisible(false);
      const fBg = this.add.graphics();
      this.drawPill(fBg, -78, -12, 156, 24, 12, 3680261, 0.88, 16766287);
      this.freezeBarFill = this.add.rectangle(-70, 0, 140, 10, 16766287, 0.95).setOrigin(0, 0.5);
      this.freezeLabel = this.add.text(0, 0, "DRIFT FROZEN", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "12px",
        color: "#291a00"
      }).setOrigin(0.5);
      this.freezeBadge.add([fBg, this.freezeBarFill, this.freezeLabel]);
      this.hudContainer.add(this.freezeBadge);
      this.muteBtn = this.add.container(0, 0);
      this.muteBg = this.add.graphics();
      this.drawPill(this.muteBg, -22, -22, 44, 44, 22, 467756, 0.85, 4113576);
      this.muteText = this.add.text(0, 0, "SFX", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "14px",
        color: "#c8fff0"
      }).setOrigin(0.5);
      const muteHit = this.add.zone(0, 0, 48, 48).setInteractive({ useHandCursor: true });
      muteHit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        audio.unlockAndStartBgm();
        const muted = audio.toggleMute();
        saveMutedSetting(muted);
        this.updateMuteButton();
        if (!muted) audio.play("click");
      });
      this.muteBtn.add([this.muteBg, this.muteText, muteHit]);
      this.hudContainer.add(this.muteBtn);
      this.tapHintsContainer = this.add.container(0, 0).setDepth(55);
      this.leftHintText = this.add.text(0, 0, "\u25C0  TAP LEFT", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: "#bdf7eb",
        stroke: "#051c24",
        strokeThickness: 4
      }).setOrigin(0.5).setAlpha(0.75);
      this.rightHintText = this.add.text(0, 0, "TAP RIGHT  \u25B6", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: "#bdf7eb",
        stroke: "#051c24",
        strokeThickness: 4
      }).setOrigin(0.5).setAlpha(0.75);
      this.tapHintsContainer.add([this.leftHintText, this.rightHintText]);
      this.tapHintsContainer.setVisible(false);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.hudContainer.setVisible(false);
    }
    createTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(80);
      const scrim = this.add.rectangle(0, 0, 2600, 2600, 267806, 0.42);
      const cardW = 368;
      const cardH = 332;
      const cardBg = this.add.graphics();
      this.drawPill(cardBg, -cardW / 2, -cardH / 2, cardW, cardH, 28, 534320, 0.92, 4972720);
      const badgeText = this.add.text(0, -134, "STORM RIVER ESCAPE", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#ffe074",
        letterSpacing: 2
      }).setOrigin(0.5);
      const titleText = this.add.text(0, -68, "LEAP FROG\nRIVER", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "46px",
        color: "#7efca6",
        stroke: "#05211b",
        strokeThickness: 8,
        align: "center",
        lineSpacing: -4
      }).setOrigin(0.5);
      const subText = this.add.text(0, 18, "Tap Left or Right to leap pad to pad.\nWatch glowing ripples & catch goldenflies!", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#d4f7ef",
        align: "center",
        lineSpacing: 4
      }).setOrigin(0.5);
      this.titleBestText = this.add.text(0, 62, "", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "16px",
        color: "#ffe074"
      }).setOrigin(0.5);
      const playBtn = this.createActionButton(0, 114, 210, 56, "PLAY", 2405502, 9369536, () => {
        audio.unlockAndStartBgm();
        audio.play("click");
        this.startRun();
      });
      this.titleOverlay.add([scrim, cardBg, badgeText, titleText, subText, this.titleBestText, playBtn]);
      this.titleOverlay.setScrollFactor(0, 0, true);
    }
    createGameOverOverlay() {
      this.gameOverOverlay = this.add.container(0, 0).setDepth(85).setVisible(false);
      const scrim = this.add.rectangle(0, 0, 2600, 2600, 266777, 0.56);
      const cardW = 350;
      const cardH = 310;
      const cardBg = this.add.graphics();
      this.drawPill(cardBg, -cardW / 2, -cardH / 2, cardW, cardH, 28, 533807, 0.94, 16743275);
      const header = this.add.text(0, -112, "SWEPT AWAY!", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "40px",
        color: "#ff8a75",
        stroke: "#2a0b09",
        strokeThickness: 7
      }).setOrigin(0.5);
      this.goNewBestBadge = this.add.text(0, -72, "\u2605 NEW BEST SCORE! \u2605", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "16px",
        color: "#ffe066"
      }).setOrigin(0.5).setVisible(false);
      this.goScoreText = this.add.text(0, -34, "SCORE  0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "32px",
        color: "#ffffff",
        stroke: "#051e26",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.goBestText = this.add.text(0, 8, "BEST  0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "20px",
        color: "#9cebd9"
      }).setOrigin(0.5);
      this.goDetailsText = this.add.text(0, 44, "Tier 1  \u2022  0 Hops  \u2022  0 Goldenflies", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#bfe8df"
      }).setOrigin(0.5);
      const retryBtn = this.createActionButton(
        0,
        104,
        228,
        56,
        "PLAY AGAIN",
        2405502,
        9369536,
        () => {
          audio.unlockAndStartBgm();
          audio.play("click");
          this.startRun();
        }
      );
      this.gameOverOverlay.add([
        scrim,
        cardBg,
        header,
        this.goNewBestBadge,
        this.goScoreText,
        this.goBestText,
        this.goDetailsText,
        retryBtn
      ]);
      this.gameOverOverlay.setScrollFactor(0, 0, true);
    }
    createActionButton(x, y, w, h, label, fillColor, strokeColor, onClick) {
      const btn = this.add.container(x, y);
      const bg = this.add.graphics();
      this.drawPill(bg, -w / 2, -h / 2, w, h, h / 2, fillColor, 1, strokeColor);
      const text = this.add.text(0, 1, label, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "26px",
        color: "#ffffff",
        stroke: "#083a28",
        strokeThickness: 5
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => btn.setScale(1.04));
      hit.on("pointerout", () => btn.setScale(1));
      hit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        btn.setScale(0.96);
        onClick();
      });
      btn.add([bg, text, hit]);
      return btn;
    }
    drawPill(g, x, y, w, h, r, fill, alpha, stroke) {
      g.clear();
      g.fillStyle(fill, alpha);
      g.fillRoundedRect(x, y, w, h, r);
      g.lineStyle(2.5, stroke, 0.9);
      g.strokeRoundedRect(x, y, w, h, r);
    }
    applyLayout() {
      const w = this.viewW;
      const h = this.viewH;
      this.waterTile.setSize(w, h);
      this.stormTint.setSize(w, h);
      this.lightningOverlay.setSize(w, h);
      const bankDisplayW = Math.max(140, Math.min(340, this.riverLeft + 95));
      this.leftBankFill.setPosition(0, 0).setSize(Math.max(0, this.riverLeft - 24), h);
      this.rightBankFill.setPosition(w, 0).setSize(Math.max(0, w - this.riverRight - 24), h);
      this.leftBankTile.setPosition(this.riverLeft - bankDisplayW + 96, 0).setSize(bankDisplayW, h).setTileScale(bankDisplayW / 1024, bankDisplayW / 1024);
      this.rightBankTile.setPosition(this.riverRight - 96, 0).setSize(bankDisplayW, h).setTileScale(bankDisplayW / 1024, bankDisplayW / 1024);
      this.livesContainer.setPosition(16, 16);
      this.muteBtn.setPosition(w - 38, 38);
      const scorePlateW = Math.min(180, w * 0.34);
      this.drawPill(
        this.scoreBg,
        w / 2 - scorePlateW / 2,
        12,
        scorePlateW,
        70,
        18,
        467756,
        0.82,
        4113576
      );
      this.scoreText.setPosition(w / 2, 14);
      this.bestHudText.setPosition(w / 2, 60);
      this.drawPill(this.tierBadgeBg, w / 2 - 42, 86, 84, 24, 12, 734528, 0.88, 16766287);
      this.tierBadgeText.setPosition(w / 2, 98);
      this.freezeBadge.setPosition(w / 2, 126);
      this.leftHintText.setPosition(Math.max(84, this.riverLeft + this.riverWidth * 0.22), h - 46);
      this.rightHintText.setPosition(Math.min(w - 84, this.riverRight - this.riverWidth * 0.22), h - 46);
      this.titleOverlay.setPosition(w / 2, h / 2);
      this.gameOverOverlay.setPosition(w / 2, h / 2);
      for (const p of this.pads) {
        p.sprite.setScale(this.padScale);
        const sx = this.colToX(p.visualCol);
        const sy = this.rowToScreenY(p.rowIndex) + p.inOffsetY;
        p.sprite.setPosition(sx, sy);
        p.shadow.setPosition(sx + 5, sy + 7);
        p.ripple.setPosition(this.colToX(p.targetCol), this.rowToScreenY(p.rowIndex));
        if (p.brokenDecoy && !p.brokenDecoy.broken) {
          p.brokenDecoy.sprite.setScale(this.padScale);
          const bx = this.colToX(p.brokenDecoy.visualCol);
          p.brokenDecoy.sprite.setPosition(bx, sy);
          p.brokenDecoy.shadow.setPosition(bx + 5, sy + 7);
        }
        if (p.flySprite) p.flySprite.setPosition(sx, sy - 14);
        if (p.flyGlow) p.flyGlow.setPosition(sx, sy - 12);
        if (p.waterfallGroup) p.waterfallGroup.setPosition(w / 2, this.rowToScreenY(p.rowIndex));
      }
      this.frogSprite.setScale(this.frogScale);
      if (!this.activeHop) {
        this.positionFrogOnCurrentPad();
      }
    }
    bindInputs() {
      this.input.on(
        "pointerdown",
        (pointer, currentlyOver) => {
          if (currentlyOver && currentlyOver.length > 0) return;
          if (this.screen !== "playing" || this.paused || this.startCooldown > 0) return;
          if (pointer.x > this.viewW - 72 && pointer.y < 72) return;
          audio.unlockAndStartBgm();
          const dir = pointer.x < this.viewW / 2 ? "left" : "right";
          this.commandHop(dir);
        }
      );
      this.input.keyboard?.on("keydown", (event) => {
        const code = event.code;
        if (code === "KeyM") {
          const muted = audio.toggleMute();
          saveMutedSetting(muted);
          this.updateMuteButton();
          return;
        }
        if (this.screen === "title" || this.screen === "gameover") {
          if (code === "Space" || code === "Enter") {
            audio.unlockAndStartBgm();
            audio.play("click");
            this.startRun();
          }
          return;
        }
        if (this.screen !== "playing" || this.paused) return;
        if (code === "ArrowLeft" || code === "KeyA") {
          audio.unlockAndStartBgm();
          this.commandHop("left");
        } else if (code === "ArrowRight" || code === "KeyD") {
          audio.unlockAndStartBgm();
          this.commandHop("right");
        }
      });
    }
    startRun() {
      this.screen = "playing";
      this.score = 0;
      this.lives = MAX_LIVES;
      this.tier = 1;
      this.hops = 0;
      this.streak = 0;
      this.goldenflies = 0;
      this.freezeRemaining = 0;
      this.brokenPadsAnnounced = false;
      this.activeHop = null;
      this.bufferedDir = null;
      this.splashTimer = 0;
      this.invulnTimer = 0;
      this.graceTimer = 0.8;
      this.startCooldown = 0.16;
      this.titleOverlay.setVisible(false);
      this.gameOverOverlay.setVisible(false);
      this.hudContainer.setVisible(true);
      this.tapHintsContainer.setVisible(true);
      this.tapHintsContainer.setAlpha(1);
      this.spawnInitialRiver();
      this.syncHud();
    }
    commandHop(dir) {
      if (this.screen !== "playing" || this.paused) return;
      if (this.splashTimer > 0) return;
      if (this.activeHop) {
        if (!this.activeHop.isMiss && this.activeHop.elapsed >= this.activeHop.duration * 0.55) {
          this.bufferedDir = dir;
        }
        return;
      }
      const nextRow = this.currentRowIndex + 1;
      const nextPad = this.pads.find((p) => p.rowIndex === nextRow);
      if (!nextPad) return;
      if (nextPad.driftState === "incoming" || nextPad.driftState === "waiting_drift") {
        nextPad.driftState = "settled";
        nextPad.visualCol = nextPad.targetCol;
        nextPad.inOffsetY = 0;
        if (nextPad.brokenDecoy && !nextPad.brokenDecoy.broken) {
          nextPad.brokenDecoy.visualCol = nextPad.brokenDecoy.col;
        }
      }
      const expectedDir = nextPad.targetCol < this.frogCol ? "left" : "right";
      const isMiss = dir !== expectedDir;
      const startX = this.frogSprite.x;
      const startY = this.frogSprite.y;
      let targetCol;
      if (!isMiss) {
        targetCol = nextPad.targetCol;
      } else {
        targetCol = dir === "left" ? this.frogCol - 1 : this.frogCol + 1;
      }
      const hitBrokenPad = Boolean(
        isMiss && nextPad.brokenDecoy && !nextPad.brokenDecoy.broken && nextPad.brokenDecoy.col === targetCol
      );
      const targetX = this.colToX(targetCol);
      const targetY = this.rowToScreenY(nextRow);
      this.activeHop = {
        dir,
        isMiss,
        hitBrokenPad,
        elapsed: 0,
        duration: isMiss ? 0.22 : 0.185,
        startX,
        startY,
        targetX,
        targetY,
        targetRowIndex: nextRow
      };
      audio.play("boing", 0.08);
      this.frogSprite.setRotation(dir === "left" ? -0.36 : 0.36);
      if (this.hops >= 2 && this.tapHintsContainer.visible) {
        this.tweens.add({
          targets: this.tapHintsContainer,
          alpha: 0,
          duration: 450,
          onComplete: () => this.tapHintsContainer.setVisible(false)
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollGamepad();
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.paused) return;
      const baseScroll = this.screen === "playing" ? 115 + (this.tier - 1) * 34 : 78;
      this.riverScrollOffset += baseScroll * dt;
      this.bankScrollOffset += baseScroll * 0.42 * dt;
      this.waterTile.tilePositionY = -this.riverScrollOffset;
      this.leftBankTile.tilePositionY = -this.bankScrollOffset;
      this.rightBankTile.tilePositionY = -this.bankScrollOffset;
      this.updateRainAndLightning(dt);
      this.updateSurfaceRipples(dt);
      if (this.screen !== "playing") {
        this.updatePadsVisuals(dt, false);
        this.positionFrogOnCurrentPad();
        return;
      }
      if (this.freezeRemaining > 0) {
        this.freezeRemaining = Math.max(0, this.freezeRemaining - dt);
        this.syncFreezeHud();
      }
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
        this.frogSprite.setAlpha(Math.sin(this.invulnTimer * 28) > 0 ? 1 : 0.45);
        if (this.invulnTimer === 0) this.frogSprite.setAlpha(1);
      }
      if (this.graceTimer > 0) {
        this.graceTimer = Math.max(0, this.graceTimer - dt);
      }
      if (this.startCooldown > 0) {
        this.startCooldown = Math.max(0, this.startCooldown - dt);
      }
      if (this.splashTimer > 0) {
        this.splashTimer = Math.max(0, this.splashTimer - dt);
        this.updatePadsVisuals(dt, true);
        if (this.splashTimer === 0) {
          this.respawnOnSafePad();
        }
        return;
      }
      if (this.graceTimer <= 0 && this.hops > 0) {
        const currentPull = 34 + (this.tier - 1) * 16 + Math.min(28, this.hops * 0.35);
        this.worldY -= currentPull * dt;
        this.targetWorldY = Math.max(this.targetWorldY - currentPull * dt, this.worldY);
      }
      const catchup = this.targetWorldY - this.worldY;
      if (catchup > 0.5) {
        this.worldY += catchup * Math.min(1, dt * 11);
      }
      if (this.activeHop) {
        this.updateActiveHop(dt);
      } else {
        this.positionFrogOnCurrentPad();
        if (this.frogSprite.y > this.viewH + 34 && this.invulnTimer <= 0) {
          this.triggerSplashPenalty(this.frogSprite.x, this.viewH - 24);
        }
      }
      while (this.highestRowSpawned < this.currentRowIndex + 10) {
        this.spawnRow(this.highestRowSpawned + 1, false);
      }
      this.cullOldPads();
      this.updatePadsVisuals(dt, true);
    }
    updateActiveHop(dt) {
      const hop = this.activeHop;
      if (!hop) return;
      hop.elapsed += dt;
      const t = Math.min(1, hop.elapsed / hop.duration);
      const easeT = 1 - (1 - t) * (1 - t);
      const liveTargetY = this.rowToScreenY(hop.targetRowIndex);
      const curX = import_phaser2.default.Math.Linear(hop.startX, hop.targetX, easeT);
      const curY = import_phaser2.default.Math.Linear(hop.startY, liveTargetY, easeT);
      const arcHeight = Math.sin(Math.PI * t) * 52;
      this.frogSprite.setPosition(curX, curY - arcHeight);
      this.frogShadow.setPosition(curX + 6, curY + 8);
      this.frogShadow.setScale(1 - Math.sin(Math.PI * t) * 0.35);
      this.frogShadow.setAlpha(0.42 - Math.sin(Math.PI * t) * 0.22);
      const scaleBoost = 1 + Math.sin(Math.PI * t) * 0.24;
      this.frogSprite.setScale(this.frogScale * scaleBoost);
      let frame = 0;
      if (t < 0.16) frame = 2;
      else if (t < 0.32) frame = 4;
      else if (t < 0.62) frame = 6;
      else if (t < 0.82) frame = 10;
      else frame = 13;
      this.frogSprite.setFrame(frame);
      if (t >= 1) {
        this.activeHop = null;
        this.frogSprite.setFrame(0);
        this.frogSprite.setRotation(0);
        this.frogSprite.setScale(this.frogScale);
        this.frogShadow.setScale(1).setAlpha(0.42);
        if (hop.isMiss) {
          if (hop.hitBrokenPad) {
            const hitPad = this.pads.find((p) => p.rowIndex === hop.targetRowIndex);
            if (hitPad?.brokenDecoy && !hitPad.brokenDecoy.broken) {
              this.shatterBrokenPad(hitPad.brokenDecoy, hop.targetX, liveTargetY);
            }
            this.triggerSplashPenalty(hop.targetX, liveTargetY, "CRACK! -1 LIFE");
          } else {
            this.triggerSplashPenalty(hop.targetX, liveTargetY);
          }
        } else {
          this.completeSuccessfulHop(hop.targetRowIndex);
        }
      }
    }
    shatterBrokenPad(decoy, x, y) {
      decoy.broken = true;
      audio.play("crack", 0.08);
      decoy.shadow.setVisible(false);
      for (let i = 0; i < 8; i++) {
        const angle = Math.PI * 2 * i / 8 + (Math.random() - 0.5) * 0.45;
        const dist = 34 + Math.random() * 48;
        const shard = this.add.image(x, y, "leaf_shard").setDepth(31).setScale(0.45 + Math.random() * 0.45).setRotation(Math.random() * Math.PI * 2);
        this.tweens.add({
          targets: shard,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist + 14,
          rotation: shard.rotation + (Math.random() > 0.5 ? 2.6 : -2.6),
          scale: 0.08,
          alpha: 0,
          duration: 340 + Math.random() * 140,
          ease: "Quad.easeOut",
          onComplete: () => shard.destroy()
        });
      }
      this.tweens.add({
        targets: decoy.sprite,
        scale: this.padScale * 0.3,
        alpha: 0,
        rotation: decoy.sprite.rotation + (Math.random() > 0.5 ? 0.9 : -0.9),
        y: decoy.sprite.y + 18,
        duration: 240,
        ease: "Quad.easeIn",
        onComplete: () => decoy.sprite.setVisible(false)
      });
    }
    completeSuccessfulHop(rowIndex) {
      const pad = this.pads.find((p) => p.rowIndex === rowIndex);
      if (!pad) return;
      this.currentRowIndex = rowIndex;
      this.frogCol = pad.targetCol;
      this.hops += 1;
      this.streak += 1;
      this.targetWorldY = Math.max(this.targetWorldY, rowIndex * this.rowSpacing);
      pad.dipAmount = 1;
      const px = this.colToX(pad.visualCol);
      const py = this.rowToScreenY(pad.rowIndex);
      this.spawnWaterDroplets(px, py, 9, 10418175);
      this.addSurfaceRipple(px, py, 24, 72, 9370856);
      audio.play("land", 0.08);
      const hopPoints = 10 + Math.min(20, Math.floor(this.streak / 5) * 2);
      this.addScore(hopPoints);
      if (pad.hasGoldenfly && !pad.goldenflyCollected) {
        pad.goldenflyCollected = true;
        pad.flySprite?.destroy();
        pad.flyGlow?.destroy();
        pad.flySprite = void 0;
        pad.flyGlow = void 0;
        this.goldenflies += 1;
        this.freezeRemaining = FREEZE_DURATION;
        this.addScore(50);
        audio.play("goldenfly");
        this.spawnGoldenSparkles(px, py - 10, 16);
        this.spawnFloatingText(px, py - 34, "+50 DRIFT FREEZE!", "#ffe066", "22px");
        this.syncFreezeHud();
      }
      if (pad.isWaterfall && !pad.waterfallTriggered) {
        pad.waterfallTriggered = true;
        this.tier += 1;
        this.addScore(100);
        audio.play("waterfall");
        this.cameras.main.shake(260, 8e-3);
        this.spawnWaterfallRush();
        this.spawnFloatingText(
          this.viewW / 2,
          this.viewH * 0.34,
          `WATERFALL DROP!
TIER ${this.tier}  +100`,
          "#c8fbff",
          "32px"
        );
      }
      this.syncHud();
      this.positionFrogOnCurrentPad();
      if (this.bufferedDir) {
        const nextDir = this.bufferedDir;
        this.bufferedDir = null;
        this.commandHop(nextDir);
      }
    }
    triggerSplashPenalty(x, y, labelText = "SPLASH! -1 LIFE") {
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      this.bufferedDir = null;
      this.activeHop = null;
      audio.play("splash");
      this.cameras.main.shake(240, 0.011);
      this.spawnWaterDroplets(x, y, 20, 14220543);
      this.addSurfaceRipple(x, y, 16, 98, 16777215);
      this.addSurfaceRipple(x, y, 8, 66, 9370856);
      this.frogSprite.setVisible(false);
      this.frogShadow.setVisible(false);
      this.spawnFloatingText(x, Math.max(120, y - 28), labelText, "#ff8a75", "24px");
      this.syncHud();
      if (this.lives <= 0) {
        this.splashTimer = 0;
        this.triggerGameOver();
      } else {
        this.splashTimer = 0.36;
      }
    }
    respawnOnSafePad() {
      this.targetWorldY = this.currentRowIndex * this.rowSpacing;
      this.worldY = this.targetWorldY;
      this.invulnTimer = 1.4;
      this.graceTimer = 0.7;
      this.frogSprite.setVisible(true);
      this.frogShadow.setVisible(true);
      this.frogSprite.setFrame(0).setRotation(0).setScale(this.frogScale);
      this.positionFrogOnCurrentPad();
      this.addSurfaceRipple(this.frogSprite.x, this.frogSprite.y, 18, 68, 8322214);
    }
    triggerGameOver() {
      this.screen = "gameover";
      audio.play("gameover");
      const isNewBest = this.score > this.bestScore;
      if (isNewBest) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }
      this.goNewBestBadge.setVisible(isNewBest && this.score > 0);
      this.goScoreText.setText(`SCORE  ${this.score}`);
      this.goBestText.setText(`BEST  ${this.bestScore}`);
      this.goDetailsText.setText(
        `Tier ${this.tier}  \u2022  ${this.hops} Hops  \u2022  ${this.goldenflies} Goldenflies`
      );
      this.hudContainer.setVisible(false);
      this.tapHintsContainer.setVisible(false);
      this.gameOverOverlay.setVisible(true);
      this.gameOverOverlay.setAlpha(0.2);
      this.tweens.add({
        targets: this.gameOverOverlay,
        alpha: 1,
        duration: 150
      });
    }
    addScore(points) {
      this.score += points;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }
      this.checkBrokenPadThreshold();
    }
    checkBrokenPadThreshold() {
      if (this.score >= BROKEN_PAD_SCORE_THRESHOLD && !this.brokenPadsAnnounced) {
        this.brokenPadsAnnounced = true;
        this.populateUpcomingBrokenPads();
        if (this.screen === "playing") {
          this.spawnFloatingText(
            this.viewW / 2,
            this.viewH * 0.34,
            "WATCH OUT!\nBROKEN PADS AHEAD!",
            "#ffd166",
            "28px"
          );
        }
      }
    }
    updatePadsVisuals(dt, activePlay) {
      const frozen = this.freezeRemaining > 0;
      const nowSec = this.time.now / 1e3;
      for (const p of this.pads) {
        const distAhead = p.rowIndex - this.currentRowIndex;
        const baseScreenY = this.rowToScreenY(p.rowIndex);
        if (p.driftState === "incoming") {
          if (distAhead <= 5.8 || !activePlay) {
            p.inProgress = Math.min(1, p.inProgress + dt * 2.2);
            const ease = 1 - Math.pow(1 - p.inProgress, 3);
            p.visualCol = import_phaser2.default.Math.Linear(p.inStartCol, p.startCol, ease);
            p.inOffsetY = import_phaser2.default.Math.Linear(-44, 0, ease);
            const pulse = 0.72 + Math.sin(nowSec * 9 + p.rowIndex) * 0.14;
            p.ripple.setPosition(this.colToX(p.startCol), baseScreenY);
            p.ripple.setScale(pulse * (this.padScale * 1.95));
            p.ripple.setAlpha((1 - p.inProgress) * 0.85);
            if (p.inProgress >= 1) {
              p.visualCol = p.startCol;
              p.inOffsetY = 0;
              p.ripple.setAlpha(0);
              p.driftState = p.variant === "drifter" ? "waiting_drift" : "settled";
            }
          } else {
            p.ripple.setPosition(this.colToX(p.startCol), baseScreenY);
            p.ripple.setScale((0.68 + Math.sin(nowSec * 7 + p.rowIndex) * 0.1) * (this.padScale * 1.9));
            p.ripple.setAlpha(0.55);
          }
        }
        if (activePlay && p.variant === "drifter") {
          if (frozen && (p.driftState === "waiting_drift" || p.driftState === "telegraph" || p.driftState === "gliding")) {
            p.targetCol = Math.round(p.visualCol);
            p.visualCol = p.targetCol;
            p.driftState = "settled";
            p.ripple.setAlpha(0);
          } else if (p.driftState === "waiting_drift" && distAhead <= 3.3 && distAhead > 1) {
            p.driftState = "telegraph";
            p.driftTimer = 0;
            audio.play("rustle", 0.1);
            this.addSurfaceRipple(this.colToX(p.visualCol), baseScreenY, 20, 62, 10287080);
          } else if (p.driftState === "telegraph") {
            p.driftTimer += dt;
            const pulse = 0.78 + Math.sin(nowSec * 14) * 0.14;
            p.ripple.setPosition(this.colToX(p.targetCol), baseScreenY);
            p.ripple.setScale(pulse * (this.padScale * 2));
            p.ripple.setAlpha(0.9);
            p.ripple.setTint(16771453);
            if (p.driftTimer >= 0.36) {
              p.driftState = "gliding";
              p.driftTimer = 0;
            }
          } else if (p.driftState === "gliding") {
            p.driftTimer += dt;
            const gT = Math.min(1, p.driftTimer / 0.34);
            const easeG = gT < 0.5 ? 2 * gT * gT : 1 - Math.pow(-2 * gT + 2, 2) / 2;
            p.visualCol = import_phaser2.default.Math.Linear(p.startCol, p.targetCol, easeG);
            p.ripple.setPosition(this.colToX(p.targetCol), baseScreenY);
            p.ripple.setAlpha((1 - gT) * 0.85);
            if (gT >= 1) {
              p.visualCol = p.targetCol;
              p.driftState = "settled";
              p.ripple.setAlpha(0);
              p.ripple.clearTint();
            }
          }
        }
        if (p.dipAmount > 0) {
          p.dipAmount = Math.max(0, p.dipAmount - dt * 5.2);
        }
        const rustleJitter = p.driftState === "telegraph" ? Math.sin(nowSec * 52) * 5.5 : 0;
        const bobY = Math.sin(nowSec * 3.1 + p.bobPhase) * 2.5;
        const dipScale = 1 - Math.sin(p.dipAmount * Math.PI) * 0.12;
        const sx = this.colToX(p.visualCol) + rustleJitter;
        const sy = baseScreenY + p.inOffsetY + bobY;
        p.sprite.setPosition(sx, sy);
        p.sprite.setScale(this.padScale * dipScale);
        p.sprite.setRotation(
          p.baseRotation + (p.driftState === "telegraph" ? Math.sin(nowSec * 42) * 0.14 : Math.sin(nowSec * 1.6 + p.bobPhase) * 0.04)
        );
        if (frozen && p.variant === "drifter") {
          p.sprite.setTint(16773544);
        } else {
          p.sprite.clearTint();
        }
        p.shadow.setPosition(sx + 5, sy + 7);
        p.shadow.setScale(dipScale);
        if (p.brokenDecoy && !p.brokenDecoy.broken) {
          const d = p.brokenDecoy;
          if (p.driftState === "incoming") {
            const ease = 1 - Math.pow(1 - p.inProgress, 3);
            d.visualCol = import_phaser2.default.Math.Linear(d.inStartCol, d.col, ease);
          } else {
            d.visualCol = d.col;
          }
          const wobbleX = Math.sin(nowSec * 7.5 + d.wobblePhase) * 2.4;
          const sinkBob = Math.sin(nowSec * 5.2 + d.wobblePhase) * 3.2 + 2.5;
          const bx = this.colToX(d.visualCol) + wobbleX;
          const by = baseScreenY + p.inOffsetY + sinkBob;
          const sinkScale = 0.96 + Math.sin(nowSec * 4.6 + d.wobblePhase) * 0.03;
          d.sprite.setPosition(bx, by);
          d.sprite.setScale(this.padScale * sinkScale);
          d.sprite.setRotation(d.baseRotation + Math.sin(nowSec * 6.8 + d.wobblePhase) * 0.085);
          d.sprite.setAlpha(0.88 + Math.sin(nowSec * 5.6 + d.wobblePhase) * 0.08);
          d.shadow.setPosition(bx + 4, by + 6);
          d.shadow.setScale(sinkScale);
        }
        if (p.flySprite && p.flyGlow && !p.goldenflyCollected) {
          const hoverY = sy - 16 + Math.sin(nowSec * 6.5 + p.bobPhase) * 5;
          const hoverX = sx + Math.cos(nowSec * 3.8 + p.bobPhase) * 7;
          p.flySprite.setPosition(hoverX, hoverY);
          p.flyGlow.setPosition(hoverX, hoverY + 2);
          p.flyGlow.setScale(0.92 + Math.sin(nowSec * 8) * 0.14);
        }
        if (p.waterfallGroup) {
          p.waterfallGroup.setPosition(this.viewW / 2, baseScreenY + 18);
        }
      }
    }
    positionFrogOnCurrentPad() {
      const pad = this.pads.find((p) => p.rowIndex === this.currentRowIndex);
      if (!pad) return;
      const fx = pad.sprite.x;
      const fy = pad.sprite.y + 8;
      this.frogSprite.setPosition(fx, fy);
      this.frogShadow.setPosition(fx + 5, fy + 4);
    }
    cullOldPads() {
      const minKeepRow = this.currentRowIndex - 4;
      while (this.pads.length > 0 && this.pads[0].rowIndex < minKeepRow) {
        const old = this.pads.shift();
        old.sprite.destroy();
        old.shadow.destroy();
        old.ripple.destroy();
        old.brokenDecoy?.sprite.destroy();
        old.brokenDecoy?.shadow.destroy();
        old.flySprite?.destroy();
        old.flyGlow?.destroy();
        old.waterfallGroup?.destroy();
      }
    }
    updateRainAndLightning(dt) {
      const g = this.rainGraphics;
      g.clear();
      const windX = -135 - (this.tier - 1) * 18;
      for (const drop of this.rainDrops) {
        drop.x += windX * dt;
        drop.y += drop.speed * dt;
        if (drop.y > this.viewH + 24) {
          drop.y = -20 - Math.random() * 60;
          drop.x = Math.random() * (this.viewW + 180);
          if (Math.random() < 0.08 && drop.x > this.riverLeft && drop.x < this.riverRight) {
            this.addSurfaceRipple(drop.x, Math.random() * this.viewH, 4, 24, 10283253);
          }
        }
        if (drop.x < -40) {
          drop.x = this.viewW + 40;
        }
        g.lineStyle(1.5, 13169919, drop.alpha);
        g.beginPath();
        g.moveTo(drop.x, drop.y);
        g.lineTo(drop.x + windX * 0.022, drop.y + drop.len);
        g.strokePath();
      }
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 9 + Math.random() * 8;
        this.lightningFlash = 0.52;
        if (this.screen === "playing") {
          audio.play("thunder", 0.06);
        }
      }
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - dt * 1.65);
        const flicker = this.lightningFlash > 0.25 && this.lightningFlash < 0.34 ? 0.14 : this.lightningFlash;
        this.lightningOverlay.setAlpha(flicker);
      } else if (this.lightningOverlay.alpha > 0) {
        this.lightningOverlay.setAlpha(0);
      }
    }
    addSurfaceRipple(x, y, startRadius, maxRadius, color) {
      if (this.surfaceRipples.length > 28) {
        this.surfaceRipples.shift();
      }
      this.surfaceRipples.push({
        x,
        y,
        radius: startRadius,
        maxRadius,
        alpha: 0.72,
        color
      });
    }
    updateSurfaceRipples(dt) {
      const g = this.rippleGraphics;
      g.clear();
      const scrollShift = (this.screen === "playing" ? 115 + (this.tier - 1) * 34 : 78) * dt * 0.5;
      for (let i = this.surfaceRipples.length - 1; i >= 0; i--) {
        const r = this.surfaceRipples[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.5) + dt * 28;
        r.y += scrollShift;
        r.alpha -= dt * 1.15;
        if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
          this.surfaceRipples.splice(i, 1);
          continue;
        }
        g.lineStyle(2.5, r.color, r.alpha);
        g.strokeCircle(r.x, r.y, r.radius);
      }
    }
    spawnWaterDroplets(x, y, count, tint) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const dist = 28 + Math.random() * 44;
        const drop = this.add.image(x, y, "water_drop").setDepth(32).setTint(tint).setScale(0.55 + Math.random() * 0.55);
        this.tweens.add({
          targets: drop,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          scale: 0.1,
          alpha: 0,
          duration: 280 + Math.random() * 140,
          ease: "Quad.easeOut",
          onComplete: () => drop.destroy()
        });
      }
    }
    spawnGoldenSparkles(x, y, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * 0.3;
        const dist = 36 + Math.random() * 54;
        const spark = this.add.image(x, y, "gold_sparkle").setDepth(35).setScale(0.7 + Math.random() * 0.6);
        this.tweens.add({
          targets: spark,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 14,
          scale: 0,
          alpha: 0,
          duration: 420 + Math.random() * 180,
          ease: "Cubic.easeOut",
          onComplete: () => spark.destroy()
        });
      }
    }
    spawnWaterfallRush() {
      for (let i = 0; i < 22; i++) {
        const px = this.riverLeft + Math.random() * this.riverWidth;
        const py = -20 - Math.random() * 140;
        const puff = this.add.image(px, py, "foam_puff").setDepth(36).setScale(0.8 + Math.random() * 1.1).setAlpha(0.8);
        this.tweens.add({
          targets: puff,
          y: this.viewH + 80,
          alpha: 0,
          duration: 620 + Math.random() * 260,
          ease: "Quad.easeIn",
          onComplete: () => puff.destroy()
        });
      }
    }
    spawnFloatingText(x, y, text, color, fontSize) {
      const label = this.add.text(x, y, text, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize,
        color,
        stroke: "#051c24",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5).setDepth(70);
      this.tweens.add({
        targets: label,
        y: y - 54,
        alpha: 0,
        duration: 900,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    syncHud() {
      this.scoreText.setText(`${this.score}`);
      this.bestHudText.setText(`BEST ${this.bestScore}`);
      this.tierBadgeText.setText(`TIER ${this.tier}`);
      for (let i = 0; i < MAX_LIVES; i++) {
        const alive = i < this.lives;
        this.heartIcons[i].setAlpha(alive ? 1 : 0.22);
        if (alive) {
          this.heartIcons[i].clearTint();
        } else {
          this.heartIcons[i].setTint(2242624);
        }
      }
      this.syncFreezeHud();
    }
    syncFreezeHud() {
      if (this.freezeRemaining > 0 && this.screen === "playing") {
        this.freezeBadge.setVisible(true);
        const pct = import_phaser2.default.Math.Clamp(this.freezeRemaining / FREEZE_DURATION, 0, 1);
        this.freezeBarFill.setDisplaySize(140 * pct, 10);
      } else {
        this.freezeBadge.setVisible(false);
      }
    }
    updateTitleBest() {
      if (this.bestScore > 0) {
        this.titleBestText.setText(`BEST SCORE: ${this.bestScore}`);
      } else {
        this.titleBestText.setText("");
      }
    }
    updateMuteButton() {
      const muted = audio.isMuted();
      this.muteText.setText(muted ? "OFF" : "SFX");
      this.muteText.setColor(muted ? "#ff9e8f" : "#c8fff0");
    }
    pollGamepad() {
      if (!navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      let pad = null;
      for (let i = 0; i < pads.length; i++) {
        if (pads[i]) {
          pad = pads[i];
          break;
        }
      }
      if (!pad) return;
      const axisX = pad.axes[0] ?? 0;
      const leftPressed = Boolean(pad.buttons[14]?.pressed) || axisX < -0.5;
      const rightPressed = Boolean(pad.buttons[15]?.pressed) || axisX > 0.5;
      const confirmPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[9]?.pressed);
      if (this.screen === "playing" && !this.paused) {
        if (leftPressed && !this.prevGamepadLeft) {
          audio.unlockAndStartBgm();
          this.commandHop("left");
        }
        if (rightPressed && !this.prevGamepadRight) {
          audio.unlockAndStartBgm();
          this.commandHop("right");
        }
      } else if (confirmPressed && !this.prevGamepadConfirm) {
        audio.unlockAndStartBgm();
        audio.play("click");
        this.startRun();
      }
      this.prevGamepadLeft = leftPressed;
      this.prevGamepadRight = rightPressed;
      this.prevGamepadConfirm = confirmPressed;
    }
    getNextPadDir() {
      const nextPad = this.pads.find((p) => p.rowIndex === this.currentRowIndex + 1);
      if (!nextPad) return "right";
      return nextPad.targetCol < this.frogCol ? "left" : "right";
    }
    nextRowHasBrokenPad() {
      const nextPad = this.pads.find((p) => p.rowIndex === this.currentRowIndex + 1);
      return Boolean(nextPad?.brokenDecoy && !nextPad.brokenDecoy.broken);
    }
    registerWindowGameHandle() {
      const scene = this;
      window.game = {
        get state() {
          return {
            screen: scene.screen,
            score: scene.score,
            bestScore: scene.bestScore,
            lives: scene.lives,
            maxLives: MAX_LIVES,
            tier: scene.tier,
            hops: scene.hops,
            goldenflies: scene.goldenflies,
            freezeRemaining: Number(scene.freezeRemaining.toFixed(2)),
            nextPadDir: scene.getNextPadDir(),
            nextRowHasBrokenPad: scene.nextRowHasBrokenPad(),
            player: {
              x: Math.round(scene.frogSprite?.x ?? 0),
              y: Math.round(scene.frogSprite?.y ?? 0),
              col: scene.frogCol,
              isHopping: Boolean(scene.activeHop)
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(dt);
          }
        },
        pause() {
          scene.paused = true;
        },
        resume() {
          scene.paused = false;
        },
        startGame() {
          scene.startRun();
        },
        hop(dir) {
          scene.commandHop(dir);
        },
        setScore(score) {
          scene.score = Math.max(0, Math.floor(score));
          scene.checkBrokenPadThreshold();
          scene.syncHud();
        }
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const renderer = game.renderer;
    const nodes = renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix?.quad) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  function bootstrap() {
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const config = {
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#0b222c",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        autoCenter: import_phaser3.default.Scale.CENTER_BOTH
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [BootScene, GameScene],
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      }
    };
    new import_phaser3.default.Game(config);
  }
  bootstrap();
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWlQVDdkbS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0dhbWVTY2VuZS50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3QgcmVuZGVyZXIgPSBnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMge1xuICAgIHJlbmRlck5vZGVzPzoge1xuICAgICAgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5kZWZpbmVkO1xuICAgIH07XG4gIH07XG4gIGNvbnN0IG5vZGVzID0gcmVuZGVyZXI/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHsgX3JlbmRlck9wdGlvbnM/OiB7IHdyYXBGcmFtZT86IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bj86IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgICAgIGZyYW1lPzoge1xuICAgICAgICAgIHUwOiBudW1iZXI7XG4gICAgICAgICAgdjA6IG51bWJlcjtcbiAgICAgICAgICB1MTogbnVtYmVyO1xuICAgICAgICAgIHYxOiBudW1iZXI7XG4gICAgICAgICAgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTPzogbnVtYmVyOyB3cmFwVD86IG51bWJlciB9IH07XG4gICAgICAgIH07XG4gICAgICAgIHV2TWF0cml4PzogeyBxdWFkOiBudW1iZXJbXSB9O1xuICAgICAgfVxuICAgIHwgdW5kZWZpbmVkO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCB8fCAhdGV4dHVyZXIucnVuKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAoY3R4LCBnbywgZWwpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGY/LnUwID09PSAwICYmXG4gICAgICBmPy52MCA9PT0gMSAmJlxuICAgICAgZj8udTEgPT09IDEgJiZcbiAgICAgIGY/LnYxID09PSAwO1xuICAgIGlmIChzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMpIHtcbiAgICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgfVxuICAgIGlmIChod1JlcGVhdCAmJiB0aGlzLnV2TWF0cml4Py5xdWFkKSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuZnVuY3Rpb24gYm9vdHN0cmFwKCk6IHZvaWQge1xuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKTtcbiAgY29uc3Qgd2lkdGggPSBjb250YWluZXI/LmNsaWVudFdpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODA7XG4gIGNvbnN0IGhlaWdodCA9IGNvbnRhaW5lcj8uY2xpZW50SGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjA7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMjIyYycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuQ0VOVEVSX0JPVEgsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbQm9vdFNjZW5lLCBHYW1lU2NlbmVdLFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbn1cblxuYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgbG9hZGluZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggLyAyLCBoZWlnaHQgLyAyLCAnTG9hZGluZyBMZWFwIEZyb2cgUml2ZXIuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjYjhmMmU2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgbG9hZGluZ1RleHQuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLmltYWdlKCdyaXZlcl93YXRlcicsICdhc3NldHMvYmFja2dyb3VuZHMvcml2ZXJfd2F0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYW5rX2xlZnQnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JhbmtfbGVmdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hlYXJ0X2xlYWYnLCAnYXNzZXRzL3Nwcml0ZXMvaGVhcnRfbGVhZi5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnbGlseV9wYWRzJywgJ2Fzc2V0cy9zcHJpdGVzL2xpbHlfcGFkc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZnJvZ19qdW1wJywgJ2Fzc2V0cy9zcHJpdGVzL2Zyb2dfanVtcF84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZ29sZGVuZmx5X2ZseScsICdhc3NldHMvc3ByaXRlcy9nb2xkZW5mbHlfZmx5Xzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZUVmZmVjdFRleHR1cmVzKCk7XG4gICAgYXVkaW8uaW5pdCgpO1xuXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnZ29sZGVuZmx5X2hvdmVyJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnZ29sZGVuZmx5X2hvdmVyJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdnb2xkZW5mbHlfZmx5JywgeyBzdGFydDogMCwgZW5kOiAxMSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxNCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXJ0TmV4dCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScpO1xuICAgIH07XG5cbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pLnRoZW4oc3RhcnROZXh0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhcnROZXh0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFZmZlY3RUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCd3YXRlcl9kcm9wJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhiZWY4ZmYsIDAuOTUpO1xuICAgICAgZy5maWxsQ2lyY2xlKDgsIDgsIDYpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOSk7XG4gICAgICBnLmZpbGxDaXJjbGUoNiwgNiwgMi41KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCd3YXRlcl9kcm9wJywgMTYsIDE2KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2dvbGRfc3BhcmtsZScpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlMTY5LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCA1KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCAyLjUpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ2dvbGRfc3BhcmtsZScsIDE2LCAxNik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdmb2FtX3B1ZmYnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGU4ZmJmZiwgMC44NSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMTYsIDE2LCAxNCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZSgxMywgMTMsIDgpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ2ZvYW1fcHVmZicsIDMyLCAzMik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdnbG93X3JpbmcnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmxpbmVTdHlsZSg1LCAweDdlZmNlOCwgMC45NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSg2NCwgNjQsIDUyKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmYzYjAsIDAuOCk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSg2NCwgNjQsIDQyKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdnbG93X3JpbmcnLCAxMjgsIDEyOCk7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdsZWFmX3NoYXJkJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHg3YzhmMzgsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKDQsIDE4KTtcbiAgICAgIGcubGluZVRvKDE0LCAzKTtcbiAgICAgIGcubGluZVRvKDI2LCAxMik7XG4gICAgICBnLmxpbmVUbygxOCwgMjUpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4M2IyZDEyLCAwLjk1KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ2xlYWZfc2hhcmQnLCAzMCwgMzApO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxudHlwZSBTZnhOYW1lID1cbiAgfCAnYm9pbmcnXG4gIHwgJ2xhbmQnXG4gIHwgJ3NwbGFzaCdcbiAgfCAnY3JhY2snXG4gIHwgJ2dvbGRlbmZseSdcbiAgfCAnd2F0ZXJmYWxsJ1xuICB8ICd0aHVuZGVyJ1xuICB8ICdydXN0bGUnXG4gIHwgJ2NsaWNrJ1xuICB8ICdnYW1lb3Zlcic7XG5cbmNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhOYW1lLCBIb3dsPj4gPSB7fTtcbiAgcHJpdmF0ZSBpbml0aWFsaXplZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmluaXRpYWxpemVkKSByZXR1cm47XG4gICAgdGhpcy5pbml0aWFsaXplZCA9IHRydWU7XG4gICAgLy8gTWFuYWdlIEF1ZGlvQ29udGV4dCByZXN1bWUgZXhwbGljaXRseSB3aXRoIC5jYXRjaCgpIHRvIHByZXZlbnQgdW5oYW5kbGVkIEludmFsaWRTdGF0ZUVycm9yXG4gICAgSG93bGVyLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21fcml2ZXIubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjM4LFxuICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGRlZnM6IFJlY29yZDxTZnhOYW1lLCB7IHNyYzogc3RyaW5nOyB2b2x1bWU6IG51bWJlciB9PiA9IHtcbiAgICAgIGJvaW5nOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfYm9pbmcud2F2Jywgdm9sdW1lOiAwLjUyIH0sXG4gICAgICBsYW5kOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfbGFuZC53YXYnLCB2b2x1bWU6IDAuNDIgfSxcbiAgICAgIHNwbGFzaDogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X3NwbGFzaC53YXYnLCB2b2x1bWU6IDAuNjUgfSxcbiAgICAgIGNyYWNrOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfY3JhY2sud2F2Jywgdm9sdW1lOiAwLjcyIH0sXG4gICAgICBnb2xkZW5mbHk6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9nb2xkZW5mbHkud2F2Jywgdm9sdW1lOiAwLjYgfSxcbiAgICAgIHdhdGVyZmFsbDogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X3dhdGVyZmFsbC53YXYnLCB2b2x1bWU6IDAuNjggfSxcbiAgICAgIHRodW5kZXI6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF90aHVuZGVyLndhdicsIHZvbHVtZTogMC40MiB9LFxuICAgICAgcnVzdGxlOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfcnVzdGxlLndhdicsIHZvbHVtZTogMC4zNCB9LFxuICAgICAgY2xpY2s6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLCB2b2x1bWU6IDAuNDggfSxcbiAgICAgIGdhbWVvdmVyOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfZ2FtZW92ZXIud2F2Jywgdm9sdW1lOiAwLjU4IH0sXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgW2tleSwgY2ZnXSBvZiBPYmplY3QuZW50cmllcyhkZWZzKSBhcyBbU2Z4TmFtZSwgeyBzcmM6IHN0cmluZzsgdm9sdW1lOiBudW1iZXIgfV1bXSkge1xuICAgICAgdGhpcy5zZnhba2V5XSA9IG5ldyBIb3dsKHtcbiAgICAgICAgc3JjOiBbY2ZnLnNyY10sXG4gICAgICAgIHZvbHVtZTogY2ZnLnZvbHVtZSxcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pbml0aWFsaXplZCkgdGhpcy5pbml0KCk7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGRldmljZSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCByYXRlVmFyaWF0aW9uID0gMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pbml0aWFsaXplZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtuYW1lXTtcbiAgICBpZiAoIXNvdW5kKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgY29uc3QgaWQgPSBzb3VuZC5wbGF5KCk7XG4gICAgICBpZiAocmF0ZVZhcmlhdGlvbiA+IDApIHtcbiAgICAgICAgY29uc3QgcmF0ZSA9IDEgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIHJhdGVWYXJpYXRpb247XG4gICAgICAgIHNvdW5kLnJhdGUocmF0ZSwgaWQpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGRldmljZSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgSG93bGVyLm11dGUobXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBsb2FkQmVzdFNjb3JlLFxuICBsb2FkTXV0ZWRTZXR0aW5nLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlQmVzdFNjb3JlLFxuICBzYXZlTXV0ZWRTZXR0aW5nLFxufSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lU2NyZWVuLCBHYW1lU3RhdGVTbmFwc2hvdCwgSG9wRGlyZWN0aW9uLCBQYWRWYXJpYW50IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQnJva2VuUGFkRGVjb3kge1xuICBjb2w6IG51bWJlcjtcbiAgdmlzdWFsQ29sOiBudW1iZXI7XG4gIGluU3RhcnRDb2w6IG51bWJlcjtcbiAgYmFzZVJvdGF0aW9uOiBudW1iZXI7XG4gIHdvYmJsZVBoYXNlOiBudW1iZXI7XG4gIGJyb2tlbjogYm9vbGVhbjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xufVxuXG5pbnRlcmZhY2UgUGFkRW50aXR5IHtcbiAgcm93SW5kZXg6IG51bWJlcjtcbiAgcHJldlRhcmdldENvbDogbnVtYmVyO1xuICBzdGFydENvbDogbnVtYmVyO1xuICB0YXJnZXRDb2w6IG51bWJlcjtcbiAgdmlzdWFsQ29sOiBudW1iZXI7XG4gIHZhcmlhbnQ6IFBhZFZhcmlhbnQ7XG4gIGRyaWZ0U3RhdGU6ICdpbmNvbWluZycgfCAnd2FpdGluZ19kcmlmdCcgfCAndGVsZWdyYXBoJyB8ICdnbGlkaW5nJyB8ICdzZXR0bGVkJztcbiAgZHJpZnRUaW1lcjogbnVtYmVyO1xuICBpblByb2dyZXNzOiBudW1iZXI7XG4gIGluU3RhcnRDb2w6IG51bWJlcjtcbiAgaW5PZmZzZXRZOiBudW1iZXI7XG4gIGhhc0dvbGRlbmZseTogYm9vbGVhbjtcbiAgZ29sZGVuZmx5Q29sbGVjdGVkOiBib29sZWFuO1xuICBpc1dhdGVyZmFsbDogYm9vbGVhbjtcbiAgd2F0ZXJmYWxsVHJpZ2dlcmVkOiBib29sZWFuO1xuICBkaXBBbW91bnQ6IG51bWJlcjtcbiAgYmFzZVJvdGF0aW9uOiBudW1iZXI7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgc2hhZG93OiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZTtcbiAgcmlwcGxlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJyb2tlbkRlY295PzogQnJva2VuUGFkRGVjb3k7XG4gIGZseVNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGZseUdsb3c/OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB3YXRlcmZhbGxHcm91cD86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG59XG5cbmludGVyZmFjZSBSYWluRHJvcCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFN1cmZhY2VSaXBwbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQWN0aXZlSG9wIHtcbiAgZGlyOiBIb3BEaXJlY3Rpb247XG4gIGlzTWlzczogYm9vbGVhbjtcbiAgaGl0QnJva2VuUGFkOiBib29sZWFuO1xuICBlbGFwc2VkOiBudW1iZXI7XG4gIGR1cmF0aW9uOiBudW1iZXI7XG4gIHN0YXJ0WDogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIHRhcmdldFJvd0luZGV4OiBudW1iZXI7XG59XG5cbmNvbnN0IE1BWF9MSVZFUyA9IDM7XG5jb25zdCBDT0xTID0gNDtcbmNvbnN0IFdBVEVSRkFMTF9JTlRFUlZBTCA9IDI1O1xuY29uc3QgRlJFRVpFX0RVUkFUSU9OID0gNS4wO1xuY29uc3QgQlJPS0VOX1BBRF9TQ09SRV9USFJFU0hPTEQgPSA0MDAwO1xuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgcml2ZXJMZWZ0ID0gMzYwO1xuICBwcml2YXRlIHJpdmVyUmlnaHQgPSA5MjA7XG4gIHByaXZhdGUgcml2ZXJXaWR0aCA9IDU2MDtcbiAgcHJpdmF0ZSBjb2xTcGFjaW5nID0gMTI4O1xuICBwcml2YXRlIHJvd1NwYWNpbmcgPSAxMTQ7XG4gIHByaXZhdGUgZnJvZ0FuY2hvclkgPSA1MDA7XG4gIHByaXZhdGUgcGFkU2NhbGUgPSAwLjQ0O1xuICBwcml2YXRlIGZyb2dTY2FsZSA9IDAuMzQ7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RTY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSBNQVhfTElWRVM7XG4gIHByaXZhdGUgdGllciA9IDE7XG4gIHByaXZhdGUgaG9wcyA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBnb2xkZW5mbGllcyA9IDA7XG4gIHByaXZhdGUgZnJlZXplUmVtYWluaW5nID0gMDtcbiAgcHJpdmF0ZSBicm9rZW5QYWRzQW5ub3VuY2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gV29ybGQgc2Nyb2xsICYgZnJvZyBzdGF0ZVxuICBwcml2YXRlIHdvcmxkWSA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0V29ybGRZID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50Um93SW5kZXggPSAwO1xuICBwcml2YXRlIGZyb2dDb2wgPSAxO1xuICBwcml2YXRlIGFjdGl2ZUhvcDogQWN0aXZlSG9wIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVyZWREaXI6IEhvcERpcmVjdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNwbGFzaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBpbnZ1bG5UaW1lciA9IDA7XG4gIHByaXZhdGUgZ3JhY2VUaW1lciA9IDA7XG4gIHByaXZhdGUgc3RhcnRDb29sZG93biA9IDA7XG4gIHByaXZhdGUgcml2ZXJTY3JvbGxPZmZzZXQgPSAwO1xuICBwcml2YXRlIGJhbmtTY3JvbGxPZmZzZXQgPSAwO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgcGFkczogUGFkRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBoaWdoZXN0Um93U3Bhd25lZCA9IC0xO1xuICBwcml2YXRlIGxhc3RUYXJnZXRDb2wgPSAxO1xuXG4gIC8vIEJhY2tncm91bmQgJiBlbnZpcm9ubWVudFxuICBwcml2YXRlIHdhdGVyVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGxlZnRCYW5rRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcmlnaHRCYW5rRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbGVmdEJhbmtUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgcmlnaHRCYW5rVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHN0b3JtVGludCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbGlnaHRuaW5nT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcmFpbkdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJpcHBsZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJhaW5Ecm9wczogUmFpbkRyb3BbXSA9IFtdO1xuICBwcml2YXRlIHN1cmZhY2VSaXBwbGVzOiBTdXJmYWNlUmlwcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBsaWdodG5pbmdUaW1lciA9IDg7XG4gIHByaXZhdGUgbGlnaHRuaW5nRmxhc2ggPSAwO1xuXG4gIC8vIFBsYXllciB2aXN1YWxzXG4gIHByaXZhdGUgZnJvZ1NoYWRvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBwcml2YXRlIGZyb2dTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuXG4gIC8vIEhVRCAmIE92ZXJsYXlzXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsaXZlc0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGl2ZXNCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoZWFydEljb25zOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHNjb3JlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmVzdEh1ZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aWVyQmFkZ2VCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aWVyQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZnJlZXplQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGZyZWV6ZUJhckZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGZyZWV6ZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGFwSGludHNDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxlZnRIaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJpZ2h0SGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVCZXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdhbWVPdmVyT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ29TY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnb0Jlc3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ29EZXRhaWxzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdvTmV3QmVzdEJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gSW5wdXQgJiBsaWZlY3ljbGVcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZExlZnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZFJpZ2h0ID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRDb25maXJtID0gZmFsc2U7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcjogKChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignR2FtZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1BWF9MSVZFUztcbiAgICB0aGlzLnRpZXIgPSAxO1xuICAgIHRoaXMuaG9wcyA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuZ29sZGVuZmxpZXMgPSAwO1xuICAgIHRoaXMuZnJlZXplUmVtYWluaW5nID0gMDtcbiAgICB0aGlzLmJyb2tlblBhZHNBbm5vdW5jZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMud29ybGRZID0gMDtcbiAgICB0aGlzLnRhcmdldFdvcmxkWSA9IDA7XG4gICAgdGhpcy5jdXJyZW50Um93SW5kZXggPSAwO1xuICAgIHRoaXMuZnJvZ0NvbCA9IDE7XG4gICAgdGhpcy5hY3RpdmVIb3AgPSBudWxsO1xuICAgIHRoaXMuYnVmZmVyZWREaXIgPSBudWxsO1xuICAgIHRoaXMuc3BsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuaW52dWxuVGltZXIgPSAwO1xuICAgIHRoaXMuZ3JhY2VUaW1lciA9IDA7XG4gICAgdGhpcy5wYWRzID0gW107XG4gICAgdGhpcy5oaWdoZXN0Um93U3Bhd25lZCA9IC0xO1xuICAgIHRoaXMubGFzdFRhcmdldENvbCA9IDE7XG4gICAgdGhpcy5yYWluRHJvcHMgPSBbXTtcbiAgICB0aGlzLnN1cmZhY2VSaXBwbGVzID0gW107XG4gICAgdGhpcy5saWdodG5pbmdUaW1lciA9IDcuNTtcbiAgICB0aGlzLmxpZ2h0bmluZ0ZsYXNoID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0TWV0cmljcyh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLmNyZWF0ZUVudmlyb25tZW50KCk7XG4gICAgdGhpcy5jcmVhdGVGcm9nKCk7XG4gICAgdGhpcy5zcGF3bkluaXRpYWxSaXZlcigpO1xuICAgIHRoaXMuY3JlYXRlSHVkKCk7XG4gICAgdGhpcy5jcmVhdGVUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmNyZWF0ZUdhbWVPdmVyT3ZlcmxheSgpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgc3RhdGUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgbG9hZEJlc3RTY29yZSgpLnRoZW4oKHZhbCkgPT4ge1xuICAgICAgaWYgKHZhbCA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICAgIHRoaXMuYmVzdFNjb3JlID0gdmFsO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgICAgdGhpcy51cGRhdGVUaXRsZUJlc3QoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBsb2FkTXV0ZWRTZXR0aW5nKCkudGhlbigobXV0ZWQpID0+IHtcbiAgICAgIGF1ZGlvLnNldE11dGVkKG11dGVkKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBtdXRlZDogYXVkaW8uaXNNdXRlZCgpLFxuICAgIH0pKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5jb21wdXRlTGF5b3V0TWV0cmljcyhnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dE1ldHJpY3ModzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoNDAwLCBoKTtcblxuICAgIC8vIFJpdmVyIGNoYW5uZWwgYWRhcHRzIHNtb290aGx5IGZyb20gcG9ydHJhaXQgcGhvbmVzIHRvIHdpZGUgZGVza3RvcCBzY3JlZW5zXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHRoaXMudmlld0ggPiB0aGlzLnZpZXdXICogMS4wNTtcbiAgICB0aGlzLnJpdmVyV2lkdGggPSBpc1BvcnRyYWl0XG4gICAgICA/IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld1cgKiAwLjgyLCAyOTAsIDUwMClcbiAgICAgIDogUGhhc2VyLk1hdGguQ2xhbXAodGhpcy52aWV3VyAqIDAuNTIsIDQyMCwgNTgwKTtcbiAgICB0aGlzLnJpdmVyTGVmdCA9ICh0aGlzLnZpZXdXIC0gdGhpcy5yaXZlcldpZHRoKSAvIDI7XG4gICAgdGhpcy5yaXZlclJpZ2h0ID0gdGhpcy5yaXZlckxlZnQgKyB0aGlzLnJpdmVyV2lkdGg7XG4gICAgdGhpcy5jb2xTcGFjaW5nID0gdGhpcy5yaXZlcldpZHRoIC8gKENPTFMgKyAwLjM1KTtcbiAgICB0aGlzLnJvd1NwYWNpbmcgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnZpZXdIICogMC4xNjUsIDkyLCAxMjgpO1xuICAgIHRoaXMuZnJvZ0FuY2hvclkgPSB0aGlzLnZpZXdIICogMC43MTtcblxuICAgIC8vIFByb3BvcnRpb25hbCBzcHJpdGUgc2NhbGVzIGJhc2VkIG9uIGxhbmUgd2lkdGhcbiAgICBjb25zdCBkZXNpcmVkUGFkUHggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNvbFNwYWNpbmcgKiAwLjg2LCA3OCwgMTE4KTtcbiAgICB0aGlzLnBhZFNjYWxlID0gZGVzaXJlZFBhZFB4IC8gMjU2OyAvLyAyNTZweCBvcGFxdWUgZGlhbWV0ZXIgaW5zaWRlIDUxMnB4IGZyYW1lXG4gICAgdGhpcy5mcm9nU2NhbGUgPSAoZGVzaXJlZFBhZFB4ICogMC42MikgLyAyMDk7IC8vIDIwOXB4IG9wYXF1ZSB3aWR0aCBpbnNpZGUgNTEycHggZnJhbWVcbiAgfVxuXG4gIHByaXZhdGUgY29sVG9YKGNvbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBjZW50ZXJDb2wgPSAoQ09MUyAtIDEpIC8gMjtcbiAgICByZXR1cm4gdGhpcy52aWV3VyAvIDIgKyAoY29sIC0gY2VudGVyQ29sKSAqIHRoaXMuY29sU3BhY2luZztcbiAgfVxuXG4gIHByaXZhdGUgcm93VG9TY3JlZW5ZKHJvd0luZGV4OiBudW1iZXIpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmZyb2dBbmNob3JZIC0gKHJvd0luZGV4ICogdGhpcy5yb3dTcGFjaW5nIC0gdGhpcy53b3JsZFkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbnZpcm9ubWVudCgpOiB2b2lkIHtcbiAgICB0aGlzLndhdGVyVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdILCAncml2ZXJfd2F0ZXInKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIGRhcmtlbmVkIHN0b3JtIHRpbnQgb3ZlciB3YXRlclxuICAgIHRoaXMuc3Rvcm1UaW50ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgdGhpcy52aWV3VywgdGhpcy52aWV3SCwgMHgwNjFiMjQsIDAuMjQpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMSk7XG5cbiAgICB0aGlzLnJpcHBsZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIERlZXAganVuZ2xlLXdhdGVyIGJhY2tpbmcgb3V0c2lkZSB0aGUgcml2ZXJiYW5rIHNwcml0ZXMgb24gd2lkZSBzY3JlZW5zXG4gICAgdGhpcy5sZWZ0QmFua0ZpbGwgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMDAsIHRoaXMudmlld0gsIDB4MGIzMzNhLCAxKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDQpO1xuICAgIHRoaXMucmlnaHRCYW5rRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHRoaXMudmlld1csIDAsIDEwMCwgdGhpcy52aWV3SCwgMHgwYjMzM2EsIDEpXG4gICAgICAuc2V0T3JpZ2luKDEsIDApXG4gICAgICAuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBSaXZlcmJhbmsgcGFyYWxsYXggc3RyaXBzXG4gICAgdGhpcy5sZWZ0QmFua1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgMzIwLCB0aGlzLnZpZXdILCAnYmFua19sZWZ0JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnJpZ2h0QmFua1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUodGhpcy52aWV3VywgMCwgMzIwLCB0aGlzLnZpZXdILCAnYmFua19sZWZ0JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRGbGlwWCh0cnVlKVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gUmFpbnN0b3JtIHN0cmVha3MgbGF5ZXJcbiAgICB0aGlzLnJhaW5HcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5yYWluRHJvcHMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLnZpZXdXLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy52aWV3SCxcbiAgICAgICAgbGVuOiAxNCArIE1hdGgucmFuZG9tKCkgKiAxOCxcbiAgICAgICAgc3BlZWQ6IDYyMCArIE1hdGgucmFuZG9tKCkgKiAzNDAsXG4gICAgICAgIGFscGhhOiAwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBMaWdodG5pbmcgZmxhc2ggb3ZlcmxheVxuICAgIHRoaXMubGlnaHRuaW5nT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gsIDB4ZGZmNmZmLCAwKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDQyKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRnJvZygpOiB2b2lkIHtcbiAgICB0aGlzLmZyb2dTaGFkb3cgPSB0aGlzLmFkZFxuICAgICAgLmVsbGlwc2UoMCwgMCwgNTYsIDM2LCAweDAzMTIxNywgMC40MilcbiAgICAgIC5zZXREZXB0aCgyNCk7XG5cbiAgICB0aGlzLmZyb2dTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSgwLCAwLCAnZnJvZ19qdW1wJywgMClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjc4KVxuICAgICAgLnNldFNjYWxlKHRoaXMuZnJvZ1NjYWxlKVxuICAgICAgLnNldERlcHRoKDI2KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Jbml0aWFsUml2ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclBhZHMoKTtcbiAgICB0aGlzLmhpZ2hlc3RSb3dTcGF3bmVkID0gLTE7XG4gICAgdGhpcy5jdXJyZW50Um93SW5kZXggPSAwO1xuICAgIHRoaXMuZnJvZ0NvbCA9IDE7XG4gICAgdGhpcy5sYXN0VGFyZ2V0Q29sID0gMTtcbiAgICB0aGlzLndvcmxkWSA9IDA7XG4gICAgdGhpcy50YXJnZXRXb3JsZFkgPSAwO1xuXG4gICAgLy8gU3Bhd24gc3RhcnRpbmcgc2FmZSBwYWQgKyAxMCByb3dzIHVwc3RyZWFtXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPD0gMTA7IHIrKykge1xuICAgICAgdGhpcy5zcGF3blJvdyhyLCByIDw9IDUpO1xuICAgIH1cblxuICAgIHRoaXMucG9zaXRpb25Gcm9nT25DdXJyZW50UGFkKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyUGFkcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYWRzKSB7XG4gICAgICBwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBwLnNoYWRvdy5kZXN0cm95KCk7XG4gICAgICBwLnJpcHBsZS5kZXN0cm95KCk7XG4gICAgICBwLmJyb2tlbkRlY295Py5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgcC5icm9rZW5EZWNveT8uc2hhZG93LmRlc3Ryb3koKTtcbiAgICAgIHAuZmx5U3ByaXRlPy5kZXN0cm95KCk7XG4gICAgICBwLmZseUdsb3c/LmRlc3Ryb3koKTtcbiAgICAgIHAud2F0ZXJmYWxsR3JvdXA/LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5wYWRzID0gW107XG4gIH1cblxuICBwcml2YXRlIHNwYXduUm93KHJvd0luZGV4OiBudW1iZXIsIGltbWVkaWF0ZVNldHRsZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgcHJldlRhcmdldENvbCA9IHRoaXMubGFzdFRhcmdldENvbDtcbiAgICBsZXQgdGFyZ2V0Q29sOiBudW1iZXI7XG4gICAgaWYgKHJvd0luZGV4ID09PSAwKSB7XG4gICAgICB0YXJnZXRDb2wgPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5sYXN0VGFyZ2V0Q29sO1xuICAgICAgaWYgKHByZXYgPD0gMCkge1xuICAgICAgICB0YXJnZXRDb2wgPSAxO1xuICAgICAgfSBlbHNlIGlmIChwcmV2ID49IENPTFMgLSAxKSB7XG4gICAgICAgIHRhcmdldENvbCA9IENPTFMgLSAyO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGFyZ2V0Q29sID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IHByZXYgLSAxIDogcHJldiArIDE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgcm93VGllciA9IDEgKyBNYXRoLmZsb29yKHJvd0luZGV4IC8gV0FURVJGQUxMX0lOVEVSVkFMKTtcbiAgICBjb25zdCBpc1dhdGVyZmFsbCA9IHJvd0luZGV4ID4gMCAmJiByb3dJbmRleCAlIFdBVEVSRkFMTF9JTlRFUlZBTCA9PT0gMDtcblxuICAgIC8vIERlY2lkZSBpZiB0aGlzIHBhZCBpcyBhIFdpbmQgRHJpZnRlciAoc3RhcnRzIGF0IG9wcG9zaXRlIGFkamFjZW50IGNvbHVtbiB0aGVuIGdsaWRlcyBpbnRvIHRhcmdldENvbClcbiAgICBjb25zdCBkcmlmdGVyQ2hhbmNlID1cbiAgICAgIHJvd0luZGV4IDwgNSB8fCBpc1dhdGVyZmFsbFxuICAgICAgICA/IDBcbiAgICAgICAgOiBNYXRoLm1pbigwLjQ1LCAwLjE2ICsgKHJvd1RpZXIgLSAxKSAqIDAuMDggKyBNYXRoLm1pbigwLjEyLCByb3dJbmRleCAqIDAuMDAyKSk7XG4gICAgY29uc3QgY2FuRHJpZnRPcHBvc2l0ZSA9XG4gICAgICByb3dJbmRleCA+IDAgJiZcbiAgICAgIHByZXZUYXJnZXRDb2wgPiAwICYmXG4gICAgICBwcmV2VGFyZ2V0Q29sIDwgQ09MUyAtIDEgJiZcbiAgICAgIE1hdGgucmFuZG9tKCkgPCBkcmlmdGVyQ2hhbmNlO1xuXG4gICAgY29uc3QgdmFyaWFudDogUGFkVmFyaWFudCA9IGNhbkRyaWZ0T3Bwb3NpdGVcbiAgICAgID8gJ2RyaWZ0ZXInXG4gICAgICA6IE1hdGgucmFuZG9tKCkgPCAwLjI1XG4gICAgICAgID8gJ2xvdHVzJ1xuICAgICAgICA6ICdub3JtYWwnO1xuXG4gICAgY29uc3QgZnJhbWVJbmRleCA9IHZhcmlhbnQgPT09ICdkcmlmdGVyJyA/IDIgOiB2YXJpYW50ID09PSAnbG90dXMnID8gMSA6IDA7XG5cbiAgICBsZXQgc3RhcnRDb2wgPSB0YXJnZXRDb2w7XG4gICAgaWYgKGNhbkRyaWZ0T3Bwb3NpdGUpIHtcbiAgICAgIC8vIFN0YXJ0IG9uIHRoZSBvcHBvc2l0ZSBzaWRlIG9mIHByZXZpb3VzIHBhZCwgdGhlbiB0ZWxlZ3JhcGggJiBnbGlkZSBhY3Jvc3MgdG8gdGFyZ2V0Q29sXG4gICAgICBzdGFydENvbCA9IHRhcmdldENvbCA8IHByZXZUYXJnZXRDb2wgPyBwcmV2VGFyZ2V0Q29sICsgMSA6IHByZXZUYXJnZXRDb2wgLSAxO1xuICAgIH1cblxuICAgIGNvbnN0IHNjcmVlblkgPSB0aGlzLnJvd1RvU2NyZWVuWShyb3dJbmRleCk7XG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGRcbiAgICAgIC5lbGxpcHNlKHRoaXMuY29sVG9YKHN0YXJ0Q29sKSArIDUsIHNjcmVlblkgKyA3LCAxMDgsIDk2LCAweDA0MTUxYywgMC4zNilcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyBHbG93aW5nIGxhbmRpbmcgcmlwcGxlIG1hcmtpbmcgdGhlIGV4YWN0IGxhbmRpbmcgc3BvdCBiZWZvcmUgbGVhdmVzIGRyaWZ0IGluXG4gICAgY29uc3QgcmlwcGxlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLmNvbFRvWCh0YXJnZXRDb2wpLCBzY3JlZW5ZLCAnZ2xvd19yaW5nJylcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0U2NhbGUoMC43KTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKHRoaXMuY29sVG9YKHN0YXJ0Q29sKSwgc2NyZWVuWSwgJ2xpbHlfcGFkcycsIGZyYW1lSW5kZXgpXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0U2NhbGUodGhpcy5wYWRTY2FsZSlcbiAgICAgIC5zZXRSb3RhdGlvbigoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjYpO1xuXG4gICAgLy8gR29sZGVuZmx5IHNwYXduICh+MTglIGNoYW5jZSBhZnRlciByb3cgMiwgbmV2ZXIgb24gcm93IDAvMSlcbiAgICBjb25zdCBoYXNHb2xkZW5mbHkgPSByb3dJbmRleCA+PSAzICYmIE1hdGgucmFuZG9tKCkgPCAwLjE4O1xuICAgIGxldCBmbHlTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGUgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGZseUdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmMgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGhhc0dvbGRlbmZseSkge1xuICAgICAgZmx5R2xvdyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUodGhpcy5jb2xUb1goc3RhcnRDb2wpLCBzY3JlZW5ZIC0gMTIsIDI2LCAweGZmZDg1OSwgMC4yOClcbiAgICAgICAgLnNldERlcHRoKDE4KTtcbiAgICAgIGZseVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUodGhpcy5jb2xUb1goc3RhcnRDb2wpLCBzY3JlZW5ZIC0gMTQsICdnb2xkZW5mbHlfZmx5JywgMClcbiAgICAgICAgLnNldERlcHRoKDIwKVxuICAgICAgICAuc2V0U2NhbGUoMC4yNCk7XG4gICAgICBmbHlTcHJpdGUucGxheSgnZ29sZGVuZmx5X2hvdmVyJyk7XG4gICAgfVxuXG4gICAgLy8gV2F0ZXJmYWxsIG1pbGVzdG9uZSB3aGl0ZXdhdGVyIGJhbmRcbiAgICBsZXQgd2F0ZXJmYWxsR3JvdXA6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGlzV2F0ZXJmYWxsKSB7XG4gICAgICB3YXRlcmZhbGxHcm91cCA9IHRoaXMuY3JlYXRlV2F0ZXJmYWxsQmFuZChzY3JlZW5ZKTtcbiAgICB9XG5cbiAgICBjb25zdCBpbkZyb21TaWRlID0gdGFyZ2V0Q29sIDw9IDEgPyAtMC45IDogMC45O1xuICAgIGNvbnN0IGluaXRpYWxEcmlmdFN0YXRlOiBQYWRFbnRpdHlbJ2RyaWZ0U3RhdGUnXSA9IGltbWVkaWF0ZVNldHRsZVxuICAgICAgPyBjYW5EcmlmdE9wcG9zaXRlXG4gICAgICAgID8gJ3dhaXRpbmdfZHJpZnQnXG4gICAgICAgIDogJ3NldHRsZWQnXG4gICAgICA6ICdpbmNvbWluZyc7XG5cbiAgICBjb25zdCBwYWQ6IFBhZEVudGl0eSA9IHtcbiAgICAgIHJvd0luZGV4LFxuICAgICAgcHJldlRhcmdldENvbCxcbiAgICAgIHN0YXJ0Q29sLFxuICAgICAgdGFyZ2V0Q29sLFxuICAgICAgdmlzdWFsQ29sOiBpbml0aWFsRHJpZnRTdGF0ZSA9PT0gJ2luY29taW5nJyA/IHN0YXJ0Q29sICsgaW5Gcm9tU2lkZSA6IHN0YXJ0Q29sLFxuICAgICAgdmFyaWFudCxcbiAgICAgIGRyaWZ0U3RhdGU6IGluaXRpYWxEcmlmdFN0YXRlLFxuICAgICAgZHJpZnRUaW1lcjogMCxcbiAgICAgIGluUHJvZ3Jlc3M6IGltbWVkaWF0ZVNldHRsZSA/IDEgOiAwLFxuICAgICAgaW5TdGFydENvbDogc3RhcnRDb2wgKyBpbkZyb21TaWRlLFxuICAgICAgaW5PZmZzZXRZOiBpbW1lZGlhdGVTZXR0bGUgPyAwIDogLTQ0LFxuICAgICAgaGFzR29sZGVuZmx5LFxuICAgICAgZ29sZGVuZmx5Q29sbGVjdGVkOiBmYWxzZSxcbiAgICAgIGlzV2F0ZXJmYWxsLFxuICAgICAgd2F0ZXJmYWxsVHJpZ2dlcmVkOiBmYWxzZSxcbiAgICAgIGRpcEFtb3VudDogMCxcbiAgICAgIGJhc2VSb3RhdGlvbjogc3ByaXRlLnJvdGF0aW9uLFxuICAgICAgYm9iUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHNwcml0ZSxcbiAgICAgIHNoYWRvdyxcbiAgICAgIHJpcHBsZSxcbiAgICAgIGZseVNwcml0ZSxcbiAgICAgIGZseUdsb3csXG4gICAgICB3YXRlcmZhbGxHcm91cCxcbiAgICB9O1xuXG4gICAgLy8gT25jZSBzY29yZSA+PSA0MDAwLCBzcGF3biBhIGJyb2tlbiBsaWx5IHBhZCBvbiB0aGUgb3Bwb3NpdGUgYWRqYWNlbnQgY29sdW1uXG4gICAgLy8gc28gdGhlIHBsYXllciBtdXN0IGNob29zZSB0aGUgc2FmZSBwYWQgKG5ldmVyIHJlcGxhY2VzIHRoZSBndWFyYW50ZWVkIHNhZmUgcGFkKS5cbiAgICBpZiAoXG4gICAgICB0aGlzLnNjb3JlID49IEJST0tFTl9QQURfU0NPUkVfVEhSRVNIT0xEICYmXG4gICAgICByb3dJbmRleCA+IDAgJiZcbiAgICAgICFjYW5EcmlmdE9wcG9zaXRlICYmXG4gICAgICBwcmV2VGFyZ2V0Q29sID4gMCAmJlxuICAgICAgcHJldlRhcmdldENvbCA8IENPTFMgLSAxXG4gICAgKSB7XG4gICAgICBjb25zdCBicm9rZW5Db2wgPSB0YXJnZXRDb2wgPCBwcmV2VGFyZ2V0Q29sID8gcHJldlRhcmdldENvbCArIDEgOiBwcmV2VGFyZ2V0Q29sIC0gMTtcbiAgICAgIGNvbnN0IGJyb2tlbkNoYW5jZSA9IE1hdGgubWluKFxuICAgICAgICAwLjg1LFxuICAgICAgICAwLjcyICsgTWF0aC5tYXgoMCwgdGhpcy5zY29yZSAtIEJST0tFTl9QQURfU0NPUkVfVEhSRVNIT0xEKSAqIDAuMDAwMDRcbiAgICAgICk7XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGJyb2tlbkNoYW5jZSkge1xuICAgICAgICB0aGlzLmF0dGFjaEJyb2tlbkRlY295KHBhZCwgYnJva2VuQ29sLCBpbW1lZGlhdGVTZXR0bGUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucGFkcy5wdXNoKHBhZCk7XG4gICAgdGhpcy5oaWdoZXN0Um93U3Bhd25lZCA9IHJvd0luZGV4O1xuICAgIHRoaXMubGFzdFRhcmdldENvbCA9IHRhcmdldENvbDtcbiAgfVxuXG4gIHByaXZhdGUgYXR0YWNoQnJva2VuRGVjb3kocGFkOiBQYWRFbnRpdHksIGJyb2tlbkNvbDogbnVtYmVyLCBzZXR0bGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHBhZC5icm9rZW5EZWNveSkgcmV0dXJuO1xuICAgIGNvbnN0IHNjcmVlblkgPSB0aGlzLnJvd1RvU2NyZWVuWShwYWQucm93SW5kZXgpO1xuICAgIGNvbnN0IGluRnJvbVNpZGUgPSBicm9rZW5Db2wgPD0gMSA/IC0wLjkgOiAwLjk7XG4gICAgY29uc3Qgc3RhcnRWaXN1YWxDb2wgPSBzZXR0bGVkID8gYnJva2VuQ29sIDogYnJva2VuQ29sICsgaW5Gcm9tU2lkZTtcblxuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkXG4gICAgICAuZWxsaXBzZSh0aGlzLmNvbFRvWChzdGFydFZpc3VhbENvbCkgKyA1LCBzY3JlZW5ZICsgNywgMTAyLCA5MCwgMHgwNDE1MWMsIDAuMylcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICBjb25zdCBiYXNlUm90YXRpb24gPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUodGhpcy5jb2xUb1goc3RhcnRWaXN1YWxDb2wpLCBzY3JlZW5ZLCAnbGlseV9wYWRzJywgMylcbiAgICAgIC5zZXREZXB0aCgxMSlcbiAgICAgIC5zZXRTY2FsZSh0aGlzLnBhZFNjYWxlKVxuICAgICAgLnNldFJvdGF0aW9uKGJhc2VSb3RhdGlvbik7XG5cbiAgICBwYWQuYnJva2VuRGVjb3kgPSB7XG4gICAgICBjb2w6IGJyb2tlbkNvbCxcbiAgICAgIHZpc3VhbENvbDogc3RhcnRWaXN1YWxDb2wsXG4gICAgICBpblN0YXJ0Q29sOiBicm9rZW5Db2wgKyBpbkZyb21TaWRlLFxuICAgICAgYmFzZVJvdGF0aW9uLFxuICAgICAgd29iYmxlUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIGJyb2tlbjogZmFsc2UsXG4gICAgICBzcHJpdGUsXG4gICAgICBzaGFkb3csXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVVcGNvbWluZ0Jyb2tlblBhZHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFkcykge1xuICAgICAgaWYgKFxuICAgICAgICBwLnJvd0luZGV4ID49IHRoaXMuY3VycmVudFJvd0luZGV4ICsgMSAmJlxuICAgICAgICAhcC5icm9rZW5EZWNveSAmJlxuICAgICAgICBwLnZhcmlhbnQgIT09ICdkcmlmdGVyJyAmJlxuICAgICAgICBwLnByZXZUYXJnZXRDb2wgPiAwICYmXG4gICAgICAgIHAucHJldlRhcmdldENvbCA8IENPTFMgLSAxXG4gICAgICApIHtcbiAgICAgICAgY29uc3QgYnJva2VuQ29sID0gcC50YXJnZXRDb2wgPCBwLnByZXZUYXJnZXRDb2wgPyBwLnByZXZUYXJnZXRDb2wgKyAxIDogcC5wcmV2VGFyZ2V0Q29sIC0gMTtcbiAgICAgICAgY29uc3Qgc2V0dGxlZCA9IHAuZHJpZnRTdGF0ZSAhPT0gJ2luY29taW5nJztcbiAgICAgICAgdGhpcy5hdHRhY2hCcm9rZW5EZWNveShwLCBicm9rZW5Db2wsIHNldHRsZWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlV2F0ZXJmYWxsQmFuZCh5OiBudW1iZXIpOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIodGhpcy52aWV3VyAvIDIsIHkpLnNldERlcHRoKDcpO1xuICAgIGNvbnN0IGJhbmRXID0gdGhpcy5yaXZlcldpZHRoICsgMzY7XG4gICAgY29uc3QgZm9hbUJhciA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCBiYW5kVywgMzgsIDB4YmVmNWZmLCAwLjM2KTtcbiAgICBjb25zdCBmb2FtQ29yZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCBiYW5kVywgMTQsIDB4ZmZmZmZmLCAwLjY1KTtcbiAgICBjb250YWluZXIuYWRkKFtmb2FtQmFyLCBmb2FtQ29yZV0pO1xuXG4gICAgY29uc3QgcHVmZnMgPSAxMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB1ZmZzOyBpKyspIHtcbiAgICAgIGNvbnN0IHB4ID0gLWJhbmRXIC8gMiArIChpICsgMC41KSAqIChiYW5kVyAvIHB1ZmZzKTtcbiAgICAgIGNvbnN0IHB1ZmYgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocHgsIChpICUgMiA9PT0gMCA/IC0xIDogMSkgKiA3LCAnZm9hbV9wdWZmJylcbiAgICAgICAgLnNldFNjYWxlKDAuOSArIChpICUgMykgKiAwLjIpXG4gICAgICAgIC5zZXRBbHBoYSgwLjc1KTtcbiAgICAgIGNvbnRhaW5lci5hZGQocHVmZik7XG4gICAgfVxuXG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTI4LCAnXHUyNUJDIFdBVEVSRkFMTCBEUk9QIFx1MjVCQycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZThmYmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBhM2E0YScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29udGFpbmVyLmFkZChsYWJlbCk7XG5cbiAgICByZXR1cm4gY29udGFpbmVyO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApO1xuXG4gICAgLy8gVG9wLUxlZnQ6IExpdmVzIHBpbGxcbiAgICB0aGlzLmxpdmVzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDE4LCAxOCk7XG4gICAgdGhpcy5saXZlc0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxpdmVzQ29udGFpbmVyLmFkZCh0aGlzLmxpdmVzQmcpO1xuICAgIHRoaXMuaGVhcnRJY29ucyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTUFYX0xJVkVTOyBpKyspIHtcbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMjYgKyBpICogMzYsIDIyLCAnaGVhcnRfbGVhZicpXG4gICAgICAgIC5zZXRTY2FsZSgwLjE0NSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5oZWFydEljb25zLnB1c2goaWNvbik7XG4gICAgICB0aGlzLmxpdmVzQ29udGFpbmVyLmFkZChpY29uKTtcbiAgICB9XG4gICAgdGhpcy5kcmF3UGlsbCh0aGlzLmxpdmVzQmcsIDAsIDAsIDEyNCwgNDQsIDIyLCAweDA3MjMyYywgMC44MiwgMHgzZWM0YTgpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLmxpdmVzQ29udGFpbmVyKTtcblxuICAgIC8vIFRvcC1DZW50ZXI6IFNjb3JlICsgQmVzdCArIFRpZXIgYmFkZ2VcbiAgICB0aGlzLnNjb3JlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLnNjb3JlQmcpO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwNjIwMjknLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgdGhpcy5iZXN0SHVkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQkVTVCAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzljZWJkOScsXG4gICAgICAgIHN0cm9rZTogJyMwNjIwMjknLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgdGhpcy50aWVyQmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50aWVyQmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUSUVSIDEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTU3ZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW3RoaXMuc2NvcmVUZXh0LCB0aGlzLmJlc3RIdWRUZXh0LCB0aGlzLnRpZXJCYWRnZUJnLCB0aGlzLnRpZXJCYWRnZVRleHRdKTtcblxuICAgIC8vIEdvbGRlbmZseSBEcmlmdCBGcmVlemUgQmFyIChoaWRkZW4gdW5sZXNzIGFjdGl2ZSlcbiAgICB0aGlzLmZyZWV6ZUJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGZCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3UGlsbChmQmcsIC03OCwgLTEyLCAxNTYsIDI0LCAxMiwgMHgzODI4MDUsIDAuODgsIDB4ZmZkNTRmKTtcbiAgICB0aGlzLmZyZWV6ZUJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoLTcwLCAwLCAxNDAsIDEwLCAweGZmZDU0ZiwgMC45NSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5mcmVlemVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRFJJRlQgRlJPWkVOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyMyOTFhMDAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmZyZWV6ZUJhZGdlLmFkZChbZkJnLCB0aGlzLmZyZWV6ZUJhckZpbGwsIHRoaXMuZnJlZXplTGFiZWxdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQodGhpcy5mcmVlemVCYWRnZSk7XG5cbiAgICAvLyBUb3AtUmlnaHQ6IE11dGUgdG9nZ2xlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm11dGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3UGlsbCh0aGlzLm11dGVCZywgLTIyLCAtMjIsIDQ0LCA0NCwgMjIsIDB4MDcyMzJjLCAwLjg1LCAweDNlYzRhOCk7XG4gICAgdGhpcy5tdXRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNjOGZmZjAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBtdXRlSGl0ID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDQ4LCA0OClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgbXV0ZUhpdC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgc2F2ZU11dGVkU2V0dGluZyhtdXRlZCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICAgIGlmICghbXV0ZWQpIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbdGhpcy5tdXRlQmcsIHRoaXMubXV0ZVRleHQsIG11dGVIaXRdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQodGhpcy5tdXRlQnRuKTtcblxuICAgIC8vIFN1YnRsZSBib3R0b20gdGFwIGhpbnRzIChmYWRlIG91dCBhZnRlciBmaXJzdCBmZXcgaG9wcylcbiAgICB0aGlzLnRhcEhpbnRzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDU1KTtcbiAgICB0aGlzLmxlZnRIaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyNUMwICBUQVAgTEVGVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjYmRmN2ViJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA1MWMyNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwLjc1KTtcbiAgICB0aGlzLnJpZ2h0SGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RBUCBSSUdIVCAgXHUyNUI2Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNiZGY3ZWInLFxuICAgICAgICBzdHJva2U6ICcjMDUxYzI0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEFscGhhKDAuNzUpO1xuICAgIHRoaXMudGFwSGludHNDb250YWluZXIuYWRkKFt0aGlzLmxlZnRIaW50VGV4dCwgdGhpcy5yaWdodEhpbnRUZXh0XSk7XG4gICAgdGhpcy50YXBIaW50c0NvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgwKTtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDI2MDAsIDI2MDAsIDB4MDQxNjFlLCAwLjQyKTtcblxuICAgIGNvbnN0IGNhcmRXID0gMzY4O1xuICAgIGNvbnN0IGNhcmRIID0gMzMyO1xuICAgIGNvbnN0IGNhcmRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3UGlsbChjYXJkQmcsIC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjgsIDB4MDgyNzMwLCAwLjkyLCAweDRiZTBiMCk7XG5cbiAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEzNCwgJ1NUT1JNIFJJVkVSIEVTQ0FQRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmUwNzQnLFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAyLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNjgsICdMRUFQIEZST0dcXG5SSVZFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0NnB4JyxcbiAgICAgICAgY29sb3I6ICcjN2VmY2E2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA1MjExYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogOCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogLTQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxOCwgJ1RhcCBMZWZ0IG9yIFJpZ2h0IHRvIGxlYXAgcGFkIHRvIHBhZC5cXG5XYXRjaCBnbG93aW5nIHJpcHBsZXMgJiBjYXRjaCBnb2xkZW5mbGllcyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZDRmN2VmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlQmVzdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNjIsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTA3NCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gVGFjdGlsZSBQbGF5IEJ1dHRvblxuICAgIGNvbnN0IHBsYXlCdG4gPSB0aGlzLmNyZWF0ZUFjdGlvbkJ1dHRvbigwLCAxMTQsIDIxMCwgNTYsICdQTEFZJywgMHgyNGI0N2UsIDB4OGVmN2MwLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZChbc2NyaW0sIGNhcmRCZywgYmFkZ2VUZXh0LCB0aXRsZVRleHQsIHN1YlRleHQsIHRoaXMudGl0bGVCZXN0VGV4dCwgcGxheUJ0bl0pO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlR2FtZU92ZXJPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDg1KS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDI2MDAsIDI2MDAsIDB4MDQxMjE5LCAwLjU2KTtcblxuICAgIGNvbnN0IGNhcmRXID0gMzUwO1xuICAgIGNvbnN0IGNhcmRIID0gMzEwO1xuICAgIGNvbnN0IGNhcmRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3UGlsbChjYXJkQmcsIC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjgsIDB4MDgyNTJmLCAwLjk0LCAweGZmN2I2Yik7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTExMiwgJ1NXRVBUIEFXQVkhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZjhhNzUnLFxuICAgICAgICBzdHJva2U6ICcjMmEwYjA5JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA3LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZ29OZXdCZXN0QmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTcyLCAnXHUyNjA1IE5FVyBCRVNUIFNDT1JFISBcdTI2MDUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTA2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmdvU2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0zNCwgJ1NDT1JFICAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzMycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDUxZTI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZ29CZXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA4LCAnQkVTVCAgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjOWNlYmQ5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmdvRGV0YWlsc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNDQsICdUaWVyIDEgIFx1MjAyMiAgMCBIb3BzICBcdTIwMjIgIDAgR29sZGVuZmxpZXMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjYmZlOGRmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCByZXRyeUJ0biA9IHRoaXMuY3JlYXRlQWN0aW9uQnV0dG9uKFxuICAgICAgMCxcbiAgICAgIDEwNCxcbiAgICAgIDIyOCxcbiAgICAgIDU2LFxuICAgICAgJ1BMQVkgQUdBSU4nLFxuICAgICAgMHgyNGI0N2UsXG4gICAgICAweDhlZjdjMCxcbiAgICAgICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zdGFydFJ1bigpO1xuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5hZGQoW1xuICAgICAgc2NyaW0sXG4gICAgICBjYXJkQmcsXG4gICAgICBoZWFkZXIsXG4gICAgICB0aGlzLmdvTmV3QmVzdEJhZGdlLFxuICAgICAgdGhpcy5nb1Njb3JlVGV4dCxcbiAgICAgIHRoaXMuZ29CZXN0VGV4dCxcbiAgICAgIHRoaXMuZ29EZXRhaWxzVGV4dCxcbiAgICAgIHJldHJ5QnRuLFxuICAgIF0pO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQWN0aW9uQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIHN0cm9rZUNvbG9yOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBidG4gPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd1BpbGwoYmcsIC13IC8gMiwgLWggLyAyLCB3LCBoLCBoIC8gMiwgZmlsbENvbG9yLCAxLCBzdHJva2VDb2xvcik7XG5cbiAgICBjb25zdCB0ZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwODNhMjgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCB3LCBoKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGJ0bi5zZXRTY2FsZSgxLjA0KSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4gYnRuLnNldFNjYWxlKDEuMCkpO1xuICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgYnRuLnNldFNjYWxlKDAuOTYpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuXG4gICAgYnRuLmFkZChbYmcsIHRleHQsIGhpdF0pO1xuICAgIHJldHVybiBidG47XG4gIH1cblxuICBwcml2YXRlIGRyYXdQaWxsKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGZpbGw6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICAgIHN0cm9rZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGcuY2xlYXIoKTtcbiAgICBnLmZpbGxTdHlsZShmaWxsLCBhbHBoYSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgcik7XG4gICAgZy5saW5lU3R5bGUoMi41LCBzdHJva2UsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCByKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG5cbiAgICB0aGlzLndhdGVyVGlsZS5zZXRTaXplKHcsIGgpO1xuICAgIHRoaXMuc3Rvcm1UaW50LnNldFNpemUodywgaCk7XG4gICAgdGhpcy5saWdodG5pbmdPdmVybGF5LnNldFNpemUodywgaCk7XG5cbiAgICAvLyBQb3NpdGlvbiBsZWZ0ICYgcmlnaHQgbHVzaCBiYW5rcyBjbGVhbmx5IGZyYW1pbmcgdGhlIHJpdmVyIGNoYW5uZWxcbiAgICBjb25zdCBiYW5rRGlzcGxheVcgPSBNYXRoLm1heCgxNDAsIE1hdGgubWluKDM0MCwgdGhpcy5yaXZlckxlZnQgKyA5NSkpO1xuICAgIHRoaXMubGVmdEJhbmtGaWxsLnNldFBvc2l0aW9uKDAsIDApLnNldFNpemUoTWF0aC5tYXgoMCwgdGhpcy5yaXZlckxlZnQgLSAyNCksIGgpO1xuICAgIHRoaXMucmlnaHRCYW5rRmlsbC5zZXRQb3NpdGlvbih3LCAwKS5zZXRTaXplKE1hdGgubWF4KDAsIHcgLSB0aGlzLnJpdmVyUmlnaHQgLSAyNCksIGgpO1xuXG4gICAgdGhpcy5sZWZ0QmFua1RpbGVcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnJpdmVyTGVmdCAtIGJhbmtEaXNwbGF5VyArIDk2LCAwKVxuICAgICAgLnNldFNpemUoYmFua0Rpc3BsYXlXLCBoKVxuICAgICAgLnNldFRpbGVTY2FsZShiYW5rRGlzcGxheVcgLyAxMDI0LCBiYW5rRGlzcGxheVcgLyAxMDI0KTtcblxuICAgIHRoaXMucmlnaHRCYW5rVGlsZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMucml2ZXJSaWdodCAtIDk2LCAwKVxuICAgICAgLnNldFNpemUoYmFua0Rpc3BsYXlXLCBoKVxuICAgICAgLnNldFRpbGVTY2FsZShiYW5rRGlzcGxheVcgLyAxMDI0LCBiYW5rRGlzcGxheVcgLyAxMDI0KTtcblxuICAgIC8vIFVwZGF0ZSBIVUQgcG9zaXRpb25zIHdpdGggc2FmZSBtYXJnaW5zXG4gICAgdGhpcy5saXZlc0NvbnRhaW5lci5zZXRQb3NpdGlvbigxNiwgMTYpO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbih3IC0gMzgsIDM4KTtcblxuICAgIGNvbnN0IHNjb3JlUGxhdGVXID0gTWF0aC5taW4oMTgwLCB3ICogMC4zNCk7XG4gICAgdGhpcy5kcmF3UGlsbChcbiAgICAgIHRoaXMuc2NvcmVCZyxcbiAgICAgIHcgLyAyIC0gc2NvcmVQbGF0ZVcgLyAyLFxuICAgICAgMTIsXG4gICAgICBzY29yZVBsYXRlVyxcbiAgICAgIDcwLFxuICAgICAgMTgsXG4gICAgICAweDA3MjMyYyxcbiAgICAgIDAuODIsXG4gICAgICAweDNlYzRhOFxuICAgICk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0UG9zaXRpb24odyAvIDIsIDE0KTtcbiAgICB0aGlzLmJlc3RIdWRUZXh0LnNldFBvc2l0aW9uKHcgLyAyLCA2MCk7XG5cbiAgICB0aGlzLmRyYXdQaWxsKHRoaXMudGllckJhZGdlQmcsIHcgLyAyIC0gNDIsIDg2LCA4NCwgMjQsIDEyLCAweDBiMzU0MCwgMC44OCwgMHhmZmQ1NGYpO1xuICAgIHRoaXMudGllckJhZGdlVGV4dC5zZXRQb3NpdGlvbih3IC8gMiwgOTgpO1xuXG4gICAgdGhpcy5mcmVlemVCYWRnZS5zZXRQb3NpdGlvbih3IC8gMiwgMTI2KTtcblxuICAgIHRoaXMubGVmdEhpbnRUZXh0LnNldFBvc2l0aW9uKE1hdGgubWF4KDg0LCB0aGlzLnJpdmVyTGVmdCArIHRoaXMucml2ZXJXaWR0aCAqIDAuMjIpLCBoIC0gNDYpO1xuICAgIHRoaXMucmlnaHRIaW50VGV4dC5zZXRQb3NpdGlvbihNYXRoLm1pbih3IC0gODQsIHRoaXMucml2ZXJSaWdodCAtIHRoaXMucml2ZXJXaWR0aCAqIDAuMjIpLCBoIC0gNDYpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKTtcbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuXG4gICAgLy8gUmVzY2FsZSBwYWRzICYgZnJvZ1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhZHMpIHtcbiAgICAgIHAuc3ByaXRlLnNldFNjYWxlKHRoaXMucGFkU2NhbGUpO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmNvbFRvWChwLnZpc3VhbENvbCk7XG4gICAgICBjb25zdCBzeSA9IHRoaXMucm93VG9TY3JlZW5ZKHAucm93SW5kZXgpICsgcC5pbk9mZnNldFk7XG4gICAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbihzeCwgc3kpO1xuICAgICAgcC5zaGFkb3cuc2V0UG9zaXRpb24oc3ggKyA1LCBzeSArIDcpO1xuICAgICAgcC5yaXBwbGUuc2V0UG9zaXRpb24odGhpcy5jb2xUb1gocC50YXJnZXRDb2wpLCB0aGlzLnJvd1RvU2NyZWVuWShwLnJvd0luZGV4KSk7XG4gICAgICBpZiAocC5icm9rZW5EZWNveSAmJiAhcC5icm9rZW5EZWNveS5icm9rZW4pIHtcbiAgICAgICAgcC5icm9rZW5EZWNveS5zcHJpdGUuc2V0U2NhbGUodGhpcy5wYWRTY2FsZSk7XG4gICAgICAgIGNvbnN0IGJ4ID0gdGhpcy5jb2xUb1gocC5icm9rZW5EZWNveS52aXN1YWxDb2wpO1xuICAgICAgICBwLmJyb2tlbkRlY295LnNwcml0ZS5zZXRQb3NpdGlvbihieCwgc3kpO1xuICAgICAgICBwLmJyb2tlbkRlY295LnNoYWRvdy5zZXRQb3NpdGlvbihieCArIDUsIHN5ICsgNyk7XG4gICAgICB9XG4gICAgICBpZiAocC5mbHlTcHJpdGUpIHAuZmx5U3ByaXRlLnNldFBvc2l0aW9uKHN4LCBzeSAtIDE0KTtcbiAgICAgIGlmIChwLmZseUdsb3cpIHAuZmx5R2xvdy5zZXRQb3NpdGlvbihzeCwgc3kgLSAxMik7XG4gICAgICBpZiAocC53YXRlcmZhbGxHcm91cCkgcC53YXRlcmZhbGxHcm91cC5zZXRQb3NpdGlvbih3IC8gMiwgdGhpcy5yb3dUb1NjcmVlblkocC5yb3dJbmRleCkpO1xuICAgIH1cblxuICAgIHRoaXMuZnJvZ1Nwcml0ZS5zZXRTY2FsZSh0aGlzLmZyb2dTY2FsZSk7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUhvcCkge1xuICAgICAgdGhpcy5wb3NpdGlvbkZyb2dPbkN1cnJlbnRQYWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICdwb2ludGVyZG93bicsXG4gICAgICAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGN1cnJlbnRseU92ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10pID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRseU92ZXIgJiYgY3VycmVudGx5T3Zlci5sZW5ndGggPiAwKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMuc3RhcnRDb29sZG93biA+IDApIHJldHVybjtcbiAgICAgICAgLy8gSWdub3JlIHRhcHMgaW4gdG9wLXJpZ2h0IG11dGUgYnV0dG9uIHJlZ2lvblxuICAgICAgICBpZiAocG9pbnRlci54ID4gdGhpcy52aWV3VyAtIDcyICYmIHBvaW50ZXIueSA8IDcyKSByZXR1cm47XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IGRpcjogSG9wRGlyZWN0aW9uID0gcG9pbnRlci54IDwgdGhpcy52aWV3VyAvIDIgPyAnbGVmdCcgOiAncmlnaHQnO1xuICAgICAgICB0aGlzLmNvbW1hbmRIb3AoZGlyKTtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXZlbnQ6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGNvbnN0IGNvZGUgPSBldmVudC5jb2RlO1xuICAgICAgaWYgKGNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgc2F2ZU11dGVkU2V0dGluZyhtdXRlZCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICBpZiAoY29kZSA9PT0gJ1NwYWNlJyB8fCBjb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICAgIGlmIChjb2RlID09PSAnQXJyb3dMZWZ0JyB8fCBjb2RlID09PSAnS2V5QScpIHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5jb21tYW5kSG9wKCdsZWZ0Jyk7XG4gICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBjb2RlID09PSAnS2V5RCcpIHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5jb21tYW5kSG9wKCdyaWdodCcpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy50aWVyID0gMTtcbiAgICB0aGlzLmhvcHMgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmdvbGRlbmZsaWVzID0gMDtcbiAgICB0aGlzLmZyZWV6ZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5icm9rZW5QYWRzQW5ub3VuY2VkID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVIb3AgPSBudWxsO1xuICAgIHRoaXMuYnVmZmVyZWREaXIgPSBudWxsO1xuICAgIHRoaXMuc3BsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuaW52dWxuVGltZXIgPSAwO1xuICAgIHRoaXMuZ3JhY2VUaW1lciA9IDAuODtcbiAgICB0aGlzLnN0YXJ0Q29vbGRvd24gPSAwLjE2O1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnRhcEhpbnRzQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy50YXBIaW50c0NvbnRhaW5lci5zZXRBbHBoYSgxKTtcblxuICAgIHRoaXMuc3Bhd25Jbml0aWFsUml2ZXIoKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBjb21tYW5kSG9wKGRpcjogSG9wRGlyZWN0aW9uKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5zcGxhc2hUaW1lciA+IDApIHJldHVybjtcblxuICAgIGlmICh0aGlzLmFjdGl2ZUhvcCkge1xuICAgICAgLy8gQWxsb3cgY3Jpc3AgaW5wdXQgYnVmZmVyaW5nIGluIHRoZSBsYXN0IDQwJSBvZiBhIHN1Y2Nlc3NmdWwgaG9wXG4gICAgICBpZiAoIXRoaXMuYWN0aXZlSG9wLmlzTWlzcyAmJiB0aGlzLmFjdGl2ZUhvcC5lbGFwc2VkID49IHRoaXMuYWN0aXZlSG9wLmR1cmF0aW9uICogMC41NSkge1xuICAgICAgICB0aGlzLmJ1ZmZlcmVkRGlyID0gZGlyO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG5leHRSb3cgPSB0aGlzLmN1cnJlbnRSb3dJbmRleCArIDE7XG4gICAgY29uc3QgbmV4dFBhZCA9IHRoaXMucGFkcy5maW5kKChwKSA9PiBwLnJvd0luZGV4ID09PSBuZXh0Um93KTtcbiAgICBpZiAoIW5leHRQYWQpIHJldHVybjtcblxuICAgIC8vIElmIG5leHQgcGFkIHdhcyBzb21laG93IHN0aWxsIGRyaWZ0aW5nIGluIG9yIHdhaXRpbmcsIHNldHRsZSBpdCBpbW1lZGlhdGVseSB0byBpdHMgdGFyZ2V0XG4gICAgaWYgKG5leHRQYWQuZHJpZnRTdGF0ZSA9PT0gJ2luY29taW5nJyB8fCBuZXh0UGFkLmRyaWZ0U3RhdGUgPT09ICd3YWl0aW5nX2RyaWZ0Jykge1xuICAgICAgbmV4dFBhZC5kcmlmdFN0YXRlID0gJ3NldHRsZWQnO1xuICAgICAgbmV4dFBhZC52aXN1YWxDb2wgPSBuZXh0UGFkLnRhcmdldENvbDtcbiAgICAgIG5leHRQYWQuaW5PZmZzZXRZID0gMDtcbiAgICAgIGlmIChuZXh0UGFkLmJyb2tlbkRlY295ICYmICFuZXh0UGFkLmJyb2tlbkRlY295LmJyb2tlbikge1xuICAgICAgICBuZXh0UGFkLmJyb2tlbkRlY295LnZpc3VhbENvbCA9IG5leHRQYWQuYnJva2VuRGVjb3kuY29sO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGV4cGVjdGVkRGlyOiBIb3BEaXJlY3Rpb24gPSBuZXh0UGFkLnRhcmdldENvbCA8IHRoaXMuZnJvZ0NvbCA/ICdsZWZ0JyA6ICdyaWdodCc7XG4gICAgY29uc3QgaXNNaXNzID0gZGlyICE9PSBleHBlY3RlZERpcjtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMuZnJvZ1Nwcml0ZS54O1xuICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMuZnJvZ1Nwcml0ZS55O1xuXG4gICAgbGV0IHRhcmdldENvbDogbnVtYmVyO1xuICAgIGlmICghaXNNaXNzKSB7XG4gICAgICB0YXJnZXRDb2wgPSBuZXh0UGFkLnRhcmdldENvbDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGFyZ2V0Q29sID0gZGlyID09PSAnbGVmdCcgPyB0aGlzLmZyb2dDb2wgLSAxIDogdGhpcy5mcm9nQ29sICsgMTtcbiAgICB9XG5cbiAgICBjb25zdCBoaXRCcm9rZW5QYWQgPSBCb29sZWFuKFxuICAgICAgaXNNaXNzICYmXG4gICAgICAgIG5leHRQYWQuYnJva2VuRGVjb3kgJiZcbiAgICAgICAgIW5leHRQYWQuYnJva2VuRGVjb3kuYnJva2VuICYmXG4gICAgICAgIG5leHRQYWQuYnJva2VuRGVjb3kuY29sID09PSB0YXJnZXRDb2xcbiAgICApO1xuXG4gICAgY29uc3QgdGFyZ2V0WCA9IHRoaXMuY29sVG9YKHRhcmdldENvbCk7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMucm93VG9TY3JlZW5ZKG5leHRSb3cpO1xuXG4gICAgdGhpcy5hY3RpdmVIb3AgPSB7XG4gICAgICBkaXIsXG4gICAgICBpc01pc3MsXG4gICAgICBoaXRCcm9rZW5QYWQsXG4gICAgICBlbGFwc2VkOiAwLFxuICAgICAgZHVyYXRpb246IGlzTWlzcyA/IDAuMjIgOiAwLjE4NSxcbiAgICAgIHN0YXJ0WCxcbiAgICAgIHN0YXJ0WSxcbiAgICAgIHRhcmdldFgsXG4gICAgICB0YXJnZXRZLFxuICAgICAgdGFyZ2V0Um93SW5kZXg6IG5leHRSb3csXG4gICAgfTtcblxuICAgIGF1ZGlvLnBsYXkoJ2JvaW5nJywgMC4wOCk7XG4gICAgdGhpcy5mcm9nU3ByaXRlLnNldFJvdGF0aW9uKGRpciA9PT0gJ2xlZnQnID8gLTAuMzYgOiAwLjM2KTtcblxuICAgIC8vIEZhZGUgb3V0IHRhcCBoaW50cyBvbmNlIHBsYXllciBzdGFydHMgaG9wcGluZ1xuICAgIGlmICh0aGlzLmhvcHMgPj0gMiAmJiB0aGlzLnRhcEhpbnRzQ29udGFpbmVyLnZpc2libGUpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMudGFwSGludHNDb250YWluZXIsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogNDUwLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLnRhcEhpbnRzQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICAvLyBSaXZlciBzY3JvbGwgc3BlZWQgc2NhbGVzIHNtb290aGx5IHdpdGggdGllclxuICAgIGNvbnN0IGJhc2VTY3JvbGwgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gMTE1ICsgKHRoaXMudGllciAtIDEpICogMzQgOiA3ODtcbiAgICB0aGlzLnJpdmVyU2Nyb2xsT2Zmc2V0ICs9IGJhc2VTY3JvbGwgKiBkdDtcbiAgICB0aGlzLmJhbmtTY3JvbGxPZmZzZXQgKz0gYmFzZVNjcm9sbCAqIDAuNDIgKiBkdDtcbiAgICB0aGlzLndhdGVyVGlsZS50aWxlUG9zaXRpb25ZID0gLXRoaXMucml2ZXJTY3JvbGxPZmZzZXQ7XG4gICAgdGhpcy5sZWZ0QmFua1RpbGUudGlsZVBvc2l0aW9uWSA9IC10aGlzLmJhbmtTY3JvbGxPZmZzZXQ7XG4gICAgdGhpcy5yaWdodEJhbmtUaWxlLnRpbGVQb3NpdGlvblkgPSAtdGhpcy5iYW5rU2Nyb2xsT2Zmc2V0O1xuXG4gICAgdGhpcy51cGRhdGVSYWluQW5kTGlnaHRuaW5nKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVN1cmZhY2VSaXBwbGVzKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAvLyBHZW50bGUgaWRsZSBhbmltYXRpb24gb24gdGl0bGUvZ2FtZW92ZXJcbiAgICAgIHRoaXMudXBkYXRlUGFkc1Zpc3VhbHMoZHQsIGZhbHNlKTtcbiAgICAgIHRoaXMucG9zaXRpb25Gcm9nT25DdXJyZW50UGFkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRHJpZnQgZnJlZXplIHRpbWVyXG4gICAgaWYgKHRoaXMuZnJlZXplUmVtYWluaW5nID4gMCkge1xuICAgICAgdGhpcy5mcmVlemVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLmZyZWV6ZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgIHRoaXMuc3luY0ZyZWV6ZUh1ZCgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmludnVsblRpbWVyID4gMCkge1xuICAgICAgdGhpcy5pbnZ1bG5UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaW52dWxuVGltZXIgLSBkdCk7XG4gICAgICB0aGlzLmZyb2dTcHJpdGUuc2V0QWxwaGEoTWF0aC5zaW4odGhpcy5pbnZ1bG5UaW1lciAqIDI4KSA+IDAgPyAxIDogMC40NSk7XG4gICAgICBpZiAodGhpcy5pbnZ1bG5UaW1lciA9PT0gMCkgdGhpcy5mcm9nU3ByaXRlLnNldEFscGhhKDEpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmdyYWNlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmdyYWNlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmdyYWNlVGltZXIgLSBkdCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXJ0Q29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnN0YXJ0Q29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnN0YXJ0Q29vbGRvd24gLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gSGFuZGxlIHNwbGFzaCByZWNvdmVyeSBwYXVzZVxuICAgIGlmICh0aGlzLnNwbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zcGxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc3BsYXNoVGltZXIgLSBkdCk7XG4gICAgICB0aGlzLnVwZGF0ZVBhZHNWaXN1YWxzKGR0LCB0cnVlKTtcbiAgICAgIGlmICh0aGlzLnNwbGFzaFRpbWVyID09PSAwKSB7XG4gICAgICAgIHRoaXMucmVzcGF3bk9uU2FmZVBhZCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENvbnRpbnVvdXMgcml2ZXIgY3VycmVudCBwdWxscyBwYWRzIHNsb3dseSBkb3dud2FyZCAoZXNjYWxhdGVzIHdpdGggdGllciAmIHNjb3JlKVxuICAgIGlmICh0aGlzLmdyYWNlVGltZXIgPD0gMCAmJiB0aGlzLmhvcHMgPiAwKSB7XG4gICAgICBjb25zdCBjdXJyZW50UHVsbCA9IDM0ICsgKHRoaXMudGllciAtIDEpICogMTYgKyBNYXRoLm1pbigyOCwgdGhpcy5ob3BzICogMC4zNSk7XG4gICAgICB0aGlzLndvcmxkWSAtPSBjdXJyZW50UHVsbCAqIGR0O1xuICAgICAgdGhpcy50YXJnZXRXb3JsZFkgPSBNYXRoLm1heCh0aGlzLnRhcmdldFdvcmxkWSAtIGN1cnJlbnRQdWxsICogZHQsIHRoaXMud29ybGRZKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggY2FtZXJhIGNhdGNoLXVwIHdoZW4gaG9wcGluZyBmb3J3YXJkXG4gICAgY29uc3QgY2F0Y2h1cCA9IHRoaXMudGFyZ2V0V29ybGRZIC0gdGhpcy53b3JsZFk7XG4gICAgaWYgKGNhdGNodXAgPiAwLjUpIHtcbiAgICAgIHRoaXMud29ybGRZICs9IGNhdGNodXAgKiBNYXRoLm1pbigxLCBkdCAqIDExKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYWN0aXZlIGhvcCBhcmNcbiAgICBpZiAodGhpcy5hY3RpdmVIb3ApIHtcbiAgICAgIHRoaXMudXBkYXRlQWN0aXZlSG9wKGR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wb3NpdGlvbkZyb2dPbkN1cnJlbnRQYWQoKTtcbiAgICAgIC8vIENoZWNrIGlmIHJpdmVyIHN3ZXB0IHRoZSBmcm9nIG9mZiB0aGUgYm90dG9tIGVkZ2VcbiAgICAgIGlmICh0aGlzLmZyb2dTcHJpdGUueSA+IHRoaXMudmlld0ggKyAzNCAmJiB0aGlzLmludnVsblRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyU3BsYXNoUGVuYWx0eSh0aGlzLmZyb2dTcHJpdGUueCwgdGhpcy52aWV3SCAtIDI0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBhaGVhZCBhbmQgY3VsbCBiZWhpbmRcbiAgICB3aGlsZSAodGhpcy5oaWdoZXN0Um93U3Bhd25lZCA8IHRoaXMuY3VycmVudFJvd0luZGV4ICsgMTApIHtcbiAgICAgIHRoaXMuc3Bhd25Sb3codGhpcy5oaWdoZXN0Um93U3Bhd25lZCArIDEsIGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5jdWxsT2xkUGFkcygpO1xuICAgIHRoaXMudXBkYXRlUGFkc1Zpc3VhbHMoZHQsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBY3RpdmVIb3AoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhvcCA9IHRoaXMuYWN0aXZlSG9wO1xuICAgIGlmICghaG9wKSByZXR1cm47XG5cbiAgICBob3AuZWxhcHNlZCArPSBkdDtcbiAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgaG9wLmVsYXBzZWQgLyBob3AuZHVyYXRpb24pO1xuICAgIGNvbnN0IGVhc2VUID0gMSAtICgxIC0gdCkgKiAoMSAtIHQpO1xuXG4gICAgLy8gS2VlcCB0YXJnZXRZIHN5bmNlZCB3aXRoIGxpdmUgc2Nyb2xsaW5nXG4gICAgY29uc3QgbGl2ZVRhcmdldFkgPSB0aGlzLnJvd1RvU2NyZWVuWShob3AudGFyZ2V0Um93SW5kZXgpO1xuICAgIGNvbnN0IGN1clggPSBQaGFzZXIuTWF0aC5MaW5lYXIoaG9wLnN0YXJ0WCwgaG9wLnRhcmdldFgsIGVhc2VUKTtcbiAgICBjb25zdCBjdXJZID0gUGhhc2VyLk1hdGguTGluZWFyKGhvcC5zdGFydFksIGxpdmVUYXJnZXRZLCBlYXNlVCk7XG4gICAgY29uc3QgYXJjSGVpZ2h0ID0gTWF0aC5zaW4oTWF0aC5QSSAqIHQpICogNTI7XG5cbiAgICB0aGlzLmZyb2dTcHJpdGUuc2V0UG9zaXRpb24oY3VyWCwgY3VyWSAtIGFyY0hlaWdodCk7XG4gICAgdGhpcy5mcm9nU2hhZG93LnNldFBvc2l0aW9uKGN1clggKyA2LCBjdXJZICsgOCk7XG4gICAgdGhpcy5mcm9nU2hhZG93LnNldFNjYWxlKDEgLSBNYXRoLnNpbihNYXRoLlBJICogdCkgKiAwLjM1KTtcbiAgICB0aGlzLmZyb2dTaGFkb3cuc2V0QWxwaGEoMC40MiAtIE1hdGguc2luKE1hdGguUEkgKiB0KSAqIDAuMjIpO1xuXG4gICAgY29uc3Qgc2NhbGVCb29zdCA9IDEgKyBNYXRoLnNpbihNYXRoLlBJICogdCkgKiAwLjI0O1xuICAgIHRoaXMuZnJvZ1Nwcml0ZS5zZXRTY2FsZSh0aGlzLmZyb2dTY2FsZSAqIHNjYWxlQm9vc3QpO1xuXG4gICAgLy8gU3luYyBsZWFwIHNwcml0ZXNoZWV0IGZyYW1lIGNsZWFubHkgd2l0aCBob3AgcHJvZ3Jlc3NcbiAgICBsZXQgZnJhbWUgPSAwO1xuICAgIGlmICh0IDwgMC4xNikgZnJhbWUgPSAyO1xuICAgIGVsc2UgaWYgKHQgPCAwLjMyKSBmcmFtZSA9IDQ7XG4gICAgZWxzZSBpZiAodCA8IDAuNjIpIGZyYW1lID0gNjtcbiAgICBlbHNlIGlmICh0IDwgMC44MikgZnJhbWUgPSAxMDtcbiAgICBlbHNlIGZyYW1lID0gMTM7XG4gICAgdGhpcy5mcm9nU3ByaXRlLnNldEZyYW1lKGZyYW1lKTtcblxuICAgIGlmICh0ID49IDEpIHtcbiAgICAgIHRoaXMuYWN0aXZlSG9wID0gbnVsbDtcbiAgICAgIHRoaXMuZnJvZ1Nwcml0ZS5zZXRGcmFtZSgwKTtcbiAgICAgIHRoaXMuZnJvZ1Nwcml0ZS5zZXRSb3RhdGlvbigwKTtcbiAgICAgIHRoaXMuZnJvZ1Nwcml0ZS5zZXRTY2FsZSh0aGlzLmZyb2dTY2FsZSk7XG4gICAgICB0aGlzLmZyb2dTaGFkb3cuc2V0U2NhbGUoMSkuc2V0QWxwaGEoMC40Mik7XG5cbiAgICAgIGlmIChob3AuaXNNaXNzKSB7XG4gICAgICAgIGlmIChob3AuaGl0QnJva2VuUGFkKSB7XG4gICAgICAgICAgY29uc3QgaGl0UGFkID0gdGhpcy5wYWRzLmZpbmQoKHApID0+IHAucm93SW5kZXggPT09IGhvcC50YXJnZXRSb3dJbmRleCk7XG4gICAgICAgICAgaWYgKGhpdFBhZD8uYnJva2VuRGVjb3kgJiYgIWhpdFBhZC5icm9rZW5EZWNveS5icm9rZW4pIHtcbiAgICAgICAgICAgIHRoaXMuc2hhdHRlckJyb2tlblBhZChoaXRQYWQuYnJva2VuRGVjb3ksIGhvcC50YXJnZXRYLCBsaXZlVGFyZ2V0WSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMudHJpZ2dlclNwbGFzaFBlbmFsdHkoaG9wLnRhcmdldFgsIGxpdmVUYXJnZXRZLCAnQ1JBQ0shIC0xIExJRkUnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJTcGxhc2hQZW5hbHR5KGhvcC50YXJnZXRYLCBsaXZlVGFyZ2V0WSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVTdWNjZXNzZnVsSG9wKGhvcC50YXJnZXRSb3dJbmRleCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaGF0dGVyQnJva2VuUGFkKGRlY295OiBCcm9rZW5QYWREZWNveSwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBkZWNveS5icm9rZW4gPSB0cnVlO1xuICAgIGF1ZGlvLnBsYXkoJ2NyYWNrJywgMC4wOCk7XG4gICAgZGVjb3kuc2hhZG93LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gQnVyc3Qgb2YgdG9ybiBsZWFmIHNoYXJkcyBzY2F0dGVyaW5nIGFjcm9zcyB0aGUgd2F0ZXJcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ1O1xuICAgICAgY29uc3QgZGlzdCA9IDM0ICsgTWF0aC5yYW5kb20oKSAqIDQ4O1xuICAgICAgY29uc3Qgc2hhcmQgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ2xlYWZfc2hhcmQnKVxuICAgICAgICAuc2V0RGVwdGgoMzEpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUpXG4gICAgICAgIC5zZXRSb3RhdGlvbihNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIpO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzaGFyZCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0ICsgMTQsXG4gICAgICAgIHJvdGF0aW9uOiBzaGFyZC5yb3RhdGlvbiArIChNYXRoLnJhbmRvbSgpID4gMC41ID8gMi42IDogLTIuNiksXG4gICAgICAgIHNjYWxlOiAwLjA4LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDM0MCArIE1hdGgucmFuZG9tKCkgKiAxNDAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzaGFyZC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBCcm9rZW4gcGFkIHJhcGlkbHkgY3J1bWJsZXMgYW5kIHNpbmtzIGJlbmVhdGggdGhlIHN1cmZhY2VcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZGVjb3kuc3ByaXRlLFxuICAgICAgc2NhbGU6IHRoaXMucGFkU2NhbGUgKiAwLjMsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIHJvdGF0aW9uOiBkZWNveS5zcHJpdGUucm90YXRpb24gKyAoTWF0aC5yYW5kb20oKSA+IDAuNSA/IDAuOSA6IC0wLjkpLFxuICAgICAgeTogZGVjb3kuc3ByaXRlLnkgKyAxOCxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gZGVjb3kuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVN1Y2Nlc3NmdWxIb3Aocm93SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhZCA9IHRoaXMucGFkcy5maW5kKChwKSA9PiBwLnJvd0luZGV4ID09PSByb3dJbmRleCk7XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIHRoaXMuY3VycmVudFJvd0luZGV4ID0gcm93SW5kZXg7XG4gICAgdGhpcy5mcm9nQ29sID0gcGFkLnRhcmdldENvbDtcbiAgICB0aGlzLmhvcHMgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuXG4gICAgLy8gQWR2YW5jZSB0YXJnZXRXb3JsZFkgc28gZnJvZyBzdGF5cyBuZWFyIGZyb2dBbmNob3JZXG4gICAgdGhpcy50YXJnZXRXb3JsZFkgPSBNYXRoLm1heCh0aGlzLnRhcmdldFdvcmxkWSwgcm93SW5kZXggKiB0aGlzLnJvd1NwYWNpbmcpO1xuXG4gICAgLy8gTGVhZiBkaXAgJiB3YXRlciBkcm9wbGV0IGJ1cnN0XG4gICAgcGFkLmRpcEFtb3VudCA9IDEuMDtcbiAgICBjb25zdCBweCA9IHRoaXMuY29sVG9YKHBhZC52aXN1YWxDb2wpO1xuICAgIGNvbnN0IHB5ID0gdGhpcy5yb3dUb1NjcmVlblkocGFkLnJvd0luZGV4KTtcbiAgICB0aGlzLnNwYXduV2F0ZXJEcm9wbGV0cyhweCwgcHksIDksIDB4OWVmN2ZmKTtcbiAgICB0aGlzLmFkZFN1cmZhY2VSaXBwbGUocHgsIHB5LCAyNCwgNzIsIDB4OGVmY2U4KTtcbiAgICBhdWRpby5wbGF5KCdsYW5kJywgMC4wOCk7XG5cbiAgICAvLyBTY29yZSBnYWluXG4gICAgY29uc3QgaG9wUG9pbnRzID0gMTAgKyBNYXRoLm1pbigyMCwgTWF0aC5mbG9vcih0aGlzLnN0cmVhayAvIDUpICogMik7XG4gICAgdGhpcy5hZGRTY29yZShob3BQb2ludHMpO1xuXG4gICAgLy8gQ2hlY2sgR29sZGVuZmx5IHBpY2t1cFxuICAgIGlmIChwYWQuaGFzR29sZGVuZmx5ICYmICFwYWQuZ29sZGVuZmx5Q29sbGVjdGVkKSB7XG4gICAgICBwYWQuZ29sZGVuZmx5Q29sbGVjdGVkID0gdHJ1ZTtcbiAgICAgIHBhZC5mbHlTcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgIHBhZC5mbHlHbG93Py5kZXN0cm95KCk7XG4gICAgICBwYWQuZmx5U3ByaXRlID0gdW5kZWZpbmVkO1xuICAgICAgcGFkLmZseUdsb3cgPSB1bmRlZmluZWQ7XG5cbiAgICAgIHRoaXMuZ29sZGVuZmxpZXMgKz0gMTtcbiAgICAgIHRoaXMuZnJlZXplUmVtYWluaW5nID0gRlJFRVpFX0RVUkFUSU9OO1xuICAgICAgdGhpcy5hZGRTY29yZSg1MCk7XG4gICAgICBhdWRpby5wbGF5KCdnb2xkZW5mbHknKTtcbiAgICAgIHRoaXMuc3Bhd25Hb2xkZW5TcGFya2xlcyhweCwgcHkgLSAxMCwgMTYpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChweCwgcHkgLSAzNCwgJys1MCBEUklGVCBGUkVFWkUhJywgJyNmZmUwNjYnLCAnMjJweCcpO1xuICAgICAgdGhpcy5zeW5jRnJlZXplSHVkKCk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgV2F0ZXJmYWxsIERyb3AgbWlsZXN0b25lXG4gICAgaWYgKHBhZC5pc1dhdGVyZmFsbCAmJiAhcGFkLndhdGVyZmFsbFRyaWdnZXJlZCkge1xuICAgICAgcGFkLndhdGVyZmFsbFRyaWdnZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLnRpZXIgKz0gMTtcbiAgICAgIHRoaXMuYWRkU2NvcmUoMTAwKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3dhdGVyZmFsbCcpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAwOCk7XG4gICAgICB0aGlzLnNwYXduV2F0ZXJmYWxsUnVzaCgpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgdGhpcy52aWV3VyAvIDIsXG4gICAgICAgIHRoaXMudmlld0ggKiAwLjM0LFxuICAgICAgICBgV0FURVJGQUxMIERST1AhXFxuVElFUiAke3RoaXMudGllcn0gICsxMDBgLFxuICAgICAgICAnI2M4ZmJmZicsXG4gICAgICAgICczMnB4J1xuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB0aGlzLnBvc2l0aW9uRnJvZ09uQ3VycmVudFBhZCgpO1xuXG4gICAgLy8gRXhlY3V0ZSBidWZmZXJlZCBob3AgaWYgcXVldWVkXG4gICAgaWYgKHRoaXMuYnVmZmVyZWREaXIpIHtcbiAgICAgIGNvbnN0IG5leHREaXIgPSB0aGlzLmJ1ZmZlcmVkRGlyO1xuICAgICAgdGhpcy5idWZmZXJlZERpciA9IG51bGw7XG4gICAgICB0aGlzLmNvbW1hbmRIb3AobmV4dERpcik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU3BsYXNoUGVuYWx0eSh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFiZWxUZXh0ID0gJ1NQTEFTSCEgLTEgTElGRScpOiB2b2lkIHtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJ1ZmZlcmVkRGlyID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZUhvcCA9IG51bGw7XG5cbiAgICBhdWRpby5wbGF5KCdzcGxhc2gnKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNDAsIDAuMDExKTtcbiAgICB0aGlzLnNwYXduV2F0ZXJEcm9wbGV0cyh4LCB5LCAyMCwgMHhkOGZjZmYpO1xuICAgIHRoaXMuYWRkU3VyZmFjZVJpcHBsZSh4LCB5LCAxNiwgOTgsIDB4ZmZmZmZmKTtcbiAgICB0aGlzLmFkZFN1cmZhY2VSaXBwbGUoeCwgeSwgOCwgNjYsIDB4OGVmY2U4KTtcblxuICAgIHRoaXMuZnJvZ1Nwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmZyb2dTaGFkb3cuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHgsIE1hdGgubWF4KDEyMCwgeSAtIDI4KSwgbGFiZWxUZXh0LCAnI2ZmOGE3NScsICcyNHB4Jyk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnNwbGFzaFRpbWVyID0gMDtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3BsYXNoVGltZXIgPSAwLjM2O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzcGF3bk9uU2FmZVBhZCgpOiB2b2lkIHtcbiAgICAvLyBSZS1jZW50ZXIgY3VycmVudCBwYWQgc21vb3RobHkgYXQgYW5jaG9yIGhlaWdodCBzbyBwbGF5ZXIgaGFzIGEgZmFpciByZXNldFxuICAgIHRoaXMudGFyZ2V0V29ybGRZID0gdGhpcy5jdXJyZW50Um93SW5kZXggKiB0aGlzLnJvd1NwYWNpbmc7XG4gICAgdGhpcy53b3JsZFkgPSB0aGlzLnRhcmdldFdvcmxkWTtcbiAgICB0aGlzLmludnVsblRpbWVyID0gMS40O1xuICAgIHRoaXMuZ3JhY2VUaW1lciA9IDAuNztcblxuICAgIHRoaXMuZnJvZ1Nwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuZnJvZ1NoYWRvdy5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuZnJvZ1Nwcml0ZS5zZXRGcmFtZSgwKS5zZXRSb3RhdGlvbigwKS5zZXRTY2FsZSh0aGlzLmZyb2dTY2FsZSk7XG4gICAgdGhpcy5wb3NpdGlvbkZyb2dPbkN1cnJlbnRQYWQoKTtcblxuICAgIHRoaXMuYWRkU3VyZmFjZVJpcHBsZSh0aGlzLmZyb2dTcHJpdGUueCwgdGhpcy5mcm9nU3ByaXRlLnksIDE4LCA2OCwgMHg3ZWZjYTYpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGF1ZGlvLnBsYXkoJ2dhbWVvdmVyJyk7XG5cbiAgICBjb25zdCBpc05ld0Jlc3QgPSB0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmU7XG4gICAgaWYgKGlzTmV3QmVzdCkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgc2F2ZUJlc3RTY29yZSh0aGlzLmJlc3RTY29yZSk7XG4gICAgfVxuXG4gICAgdGhpcy5nb05ld0Jlc3RCYWRnZS5zZXRWaXNpYmxlKGlzTmV3QmVzdCAmJiB0aGlzLnNjb3JlID4gMCk7XG4gICAgdGhpcy5nb1Njb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAgJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuZ29CZXN0VGV4dC5zZXRUZXh0KGBCRVNUICAke3RoaXMuYmVzdFNjb3JlfWApO1xuICAgIHRoaXMuZ29EZXRhaWxzVGV4dC5zZXRUZXh0KFxuICAgICAgYFRpZXIgJHt0aGlzLnRpZXJ9ICBcdTIwMjIgICR7dGhpcy5ob3BzfSBIb3BzICBcdTIwMjIgICR7dGhpcy5nb2xkZW5mbGllc30gR29sZGVuZmxpZXNgXG4gICAgKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudGFwSGludHNDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5zZXRBbHBoYSgwLjIpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmdhbWVPdmVyT3ZlcmxheSxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDE1MCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkU2NvcmUocG9pbnRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlICs9IHBvaW50cztcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICBzYXZlQmVzdFNjb3JlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG4gICAgdGhpcy5jaGVja0Jyb2tlblBhZFRocmVzaG9sZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0Jyb2tlblBhZFRocmVzaG9sZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY29yZSA+PSBCUk9LRU5fUEFEX1NDT1JFX1RIUkVTSE9MRCAmJiAhdGhpcy5icm9rZW5QYWRzQW5ub3VuY2VkKSB7XG4gICAgICB0aGlzLmJyb2tlblBhZHNBbm5vdW5jZWQgPSB0cnVlO1xuICAgICAgdGhpcy5wb3B1bGF0ZVVwY29taW5nQnJva2VuUGFkcygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICB0aGlzLnZpZXdXIC8gMixcbiAgICAgICAgICB0aGlzLnZpZXdIICogMC4zNCxcbiAgICAgICAgICAnV0FUQ0ggT1VUIVxcbkJST0tFTiBQQURTIEFIRUFEIScsXG4gICAgICAgICAgJyNmZmQxNjYnLFxuICAgICAgICAgICcyOHB4J1xuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFkc1Zpc3VhbHMoZHQ6IG51bWJlciwgYWN0aXZlUGxheTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGZyb3plbiA9IHRoaXMuZnJlZXplUmVtYWluaW5nID4gMDtcbiAgICBjb25zdCBub3dTZWMgPSB0aGlzLnRpbWUubm93IC8gMTAwMDtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhZHMpIHtcbiAgICAgIGNvbnN0IGRpc3RBaGVhZCA9IHAucm93SW5kZXggLSB0aGlzLmN1cnJlbnRSb3dJbmRleDtcbiAgICAgIGNvbnN0IGJhc2VTY3JlZW5ZID0gdGhpcy5yb3dUb1NjcmVlblkocC5yb3dJbmRleCk7XG5cbiAgICAgIC8vIDEuIERpc3RhbnQgbGVhZiBkcmlmdC1pbiB3aXRoIGdsb3dpbmcgbGFuZGluZyByaXBwbGVcbiAgICAgIGlmIChwLmRyaWZ0U3RhdGUgPT09ICdpbmNvbWluZycpIHtcbiAgICAgICAgaWYgKGRpc3RBaGVhZCA8PSA1LjggfHwgIWFjdGl2ZVBsYXkpIHtcbiAgICAgICAgICBwLmluUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBwLmluUHJvZ3Jlc3MgKyBkdCAqIDIuMik7XG4gICAgICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gcC5pblByb2dyZXNzLCAzKTtcbiAgICAgICAgICBwLnZpc3VhbENvbCA9IFBoYXNlci5NYXRoLkxpbmVhcihwLmluU3RhcnRDb2wsIHAuc3RhcnRDb2wsIGVhc2UpO1xuICAgICAgICAgIHAuaW5PZmZzZXRZID0gUGhhc2VyLk1hdGguTGluZWFyKC00NCwgMCwgZWFzZSk7XG5cbiAgICAgICAgICAvLyBTb2Z0IGdsb3dpbmcgbGFuZGluZyByaXBwbGUgbWFya3MgdGhlIGxhbmRpbmcgc3BvdCBqdXN0IGJlZm9yZSBsZWFmIHNldHRsZXNcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNzIgKyBNYXRoLnNpbihub3dTZWMgKiA5ICsgcC5yb3dJbmRleCkgKiAwLjE0O1xuICAgICAgICAgIHAucmlwcGxlLnNldFBvc2l0aW9uKHRoaXMuY29sVG9YKHAuc3RhcnRDb2wpLCBiYXNlU2NyZWVuWSk7XG4gICAgICAgICAgcC5yaXBwbGUuc2V0U2NhbGUocHVsc2UgKiAodGhpcy5wYWRTY2FsZSAqIDEuOTUpKTtcbiAgICAgICAgICBwLnJpcHBsZS5zZXRBbHBoYSgoMSAtIHAuaW5Qcm9ncmVzcykgKiAwLjg1KTtcblxuICAgICAgICAgIGlmIChwLmluUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgICAgcC52aXN1YWxDb2wgPSBwLnN0YXJ0Q29sO1xuICAgICAgICAgICAgcC5pbk9mZnNldFkgPSAwO1xuICAgICAgICAgICAgcC5yaXBwbGUuc2V0QWxwaGEoMCk7XG4gICAgICAgICAgICBwLmRyaWZ0U3RhdGUgPSBwLnZhcmlhbnQgPT09ICdkcmlmdGVyJyA/ICd3YWl0aW5nX2RyaWZ0JyA6ICdzZXR0bGVkJztcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gRmFyIHVwc3RyZWFtOiBzaG93IHNvZnQgZ2xvd2luZyBsYW5kaW5nIHJpcHBsZSBwcmV2aWV3XG4gICAgICAgICAgcC5yaXBwbGUuc2V0UG9zaXRpb24odGhpcy5jb2xUb1gocC5zdGFydENvbCksIGJhc2VTY3JlZW5ZKTtcbiAgICAgICAgICBwLnJpcHBsZS5zZXRTY2FsZSgoMC42OCArIE1hdGguc2luKG5vd1NlYyAqIDcgKyBwLnJvd0luZGV4KSAqIDAuMSkgKiAodGhpcy5wYWRTY2FsZSAqIDEuOSkpO1xuICAgICAgICAgIHAucmlwcGxlLnNldEFscGhhKDAuNTUpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIDIuIFdpbmQtZHJpZnRpbmcgcGFkczogdGVsZWdyYXBoIHJ1c3RsZSArIGdsb3dpbmcgcmlwcGxlLCB0aGVuIHNtb290aCBnbGlkZVxuICAgICAgaWYgKGFjdGl2ZVBsYXkgJiYgcC52YXJpYW50ID09PSAnZHJpZnRlcicpIHtcbiAgICAgICAgaWYgKGZyb3plbiAmJiAocC5kcmlmdFN0YXRlID09PSAnd2FpdGluZ19kcmlmdCcgfHwgcC5kcmlmdFN0YXRlID09PSAndGVsZWdyYXBoJyB8fCBwLmRyaWZ0U3RhdGUgPT09ICdnbGlkaW5nJykpIHtcbiAgICAgICAgICAvLyBGcmVlemUgZHJpZnQgaW4gcGxhY2UgJiBsb2NrIHRhcmdldENvbCB0byB0aGUgY2xvc2VyIHZhbGlkIGNvbHVtblxuICAgICAgICAgIHAudGFyZ2V0Q29sID0gTWF0aC5yb3VuZChwLnZpc3VhbENvbCk7XG4gICAgICAgICAgcC52aXN1YWxDb2wgPSBwLnRhcmdldENvbDtcbiAgICAgICAgICBwLmRyaWZ0U3RhdGUgPSAnc2V0dGxlZCc7XG4gICAgICAgICAgcC5yaXBwbGUuc2V0QWxwaGEoMCk7XG4gICAgICAgIH0gZWxzZSBpZiAocC5kcmlmdFN0YXRlID09PSAnd2FpdGluZ19kcmlmdCcgJiYgZGlzdEFoZWFkIDw9IDMuMyAmJiBkaXN0QWhlYWQgPiAxLjApIHtcbiAgICAgICAgICBwLmRyaWZ0U3RhdGUgPSAndGVsZWdyYXBoJztcbiAgICAgICAgICBwLmRyaWZ0VGltZXIgPSAwO1xuICAgICAgICAgIGF1ZGlvLnBsYXkoJ3J1c3RsZScsIDAuMSk7XG4gICAgICAgICAgdGhpcy5hZGRTdXJmYWNlUmlwcGxlKHRoaXMuY29sVG9YKHAudmlzdWFsQ29sKSwgYmFzZVNjcmVlblksIDIwLCA2MiwgMHg5Y2Y3ZTgpO1xuICAgICAgICB9IGVsc2UgaWYgKHAuZHJpZnRTdGF0ZSA9PT0gJ3RlbGVncmFwaCcpIHtcbiAgICAgICAgICBwLmRyaWZ0VGltZXIgKz0gZHQ7XG4gICAgICAgICAgLy8gU2hvdyBnbG93aW5nIHJpcHBsZSBhdCBkZXN0aW5hdGlvbiBjb2x1bW4gc28gcGxheWVyIGNhbiBhbnRpY2lwYXRlIHRoZSBnbGlkZSFcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNzggKyBNYXRoLnNpbihub3dTZWMgKiAxNCkgKiAwLjE0O1xuICAgICAgICAgIHAucmlwcGxlLnNldFBvc2l0aW9uKHRoaXMuY29sVG9YKHAudGFyZ2V0Q29sKSwgYmFzZVNjcmVlblkpO1xuICAgICAgICAgIHAucmlwcGxlLnNldFNjYWxlKHB1bHNlICogKHRoaXMucGFkU2NhbGUgKiAyLjApKTtcbiAgICAgICAgICBwLnJpcHBsZS5zZXRBbHBoYSgwLjkpO1xuICAgICAgICAgIHAucmlwcGxlLnNldFRpbnQoMHhmZmU5N2QpO1xuXG4gICAgICAgICAgaWYgKHAuZHJpZnRUaW1lciA+PSAwLjM2KSB7XG4gICAgICAgICAgICBwLmRyaWZ0U3RhdGUgPSAnZ2xpZGluZyc7XG4gICAgICAgICAgICBwLmRyaWZ0VGltZXIgPSAwO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChwLmRyaWZ0U3RhdGUgPT09ICdnbGlkaW5nJykge1xuICAgICAgICAgIHAuZHJpZnRUaW1lciArPSBkdDtcbiAgICAgICAgICBjb25zdCBnVCA9IE1hdGgubWluKDEsIHAuZHJpZnRUaW1lciAvIDAuMzQpO1xuICAgICAgICAgIGNvbnN0IGVhc2VHID0gZ1QgPCAwLjUgPyAyICogZ1QgKiBnVCA6IDEgLSBNYXRoLnBvdygtMiAqIGdUICsgMiwgMikgLyAyO1xuICAgICAgICAgIHAudmlzdWFsQ29sID0gUGhhc2VyLk1hdGguTGluZWFyKHAuc3RhcnRDb2wsIHAudGFyZ2V0Q29sLCBlYXNlRyk7XG4gICAgICAgICAgcC5yaXBwbGUuc2V0UG9zaXRpb24odGhpcy5jb2xUb1gocC50YXJnZXRDb2wpLCBiYXNlU2NyZWVuWSk7XG4gICAgICAgICAgcC5yaXBwbGUuc2V0QWxwaGEoKDEgLSBnVCkgKiAwLjg1KTtcbiAgICAgICAgICBpZiAoZ1QgPj0gMSkge1xuICAgICAgICAgICAgcC52aXN1YWxDb2wgPSBwLnRhcmdldENvbDtcbiAgICAgICAgICAgIHAuZHJpZnRTdGF0ZSA9ICdzZXR0bGVkJztcbiAgICAgICAgICAgIHAucmlwcGxlLnNldEFscGhhKDApO1xuICAgICAgICAgICAgcC5yaXBwbGUuY2xlYXJUaW50KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIERpcCByZWNvdmVyeSAmIGdlbnRsZSB3YXRlciBib2JiaW5nXG4gICAgICBpZiAocC5kaXBBbW91bnQgPiAwKSB7XG4gICAgICAgIHAuZGlwQW1vdW50ID0gTWF0aC5tYXgoMCwgcC5kaXBBbW91bnQgLSBkdCAqIDUuMik7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJ1c3RsZUppdHRlciA9XG4gICAgICAgIHAuZHJpZnRTdGF0ZSA9PT0gJ3RlbGVncmFwaCcgPyBNYXRoLnNpbihub3dTZWMgKiA1MikgKiA1LjUgOiAwO1xuICAgICAgY29uc3QgYm9iWSA9IE1hdGguc2luKG5vd1NlYyAqIDMuMSArIHAuYm9iUGhhc2UpICogMi41O1xuICAgICAgY29uc3QgZGlwU2NhbGUgPSAxIC0gTWF0aC5zaW4ocC5kaXBBbW91bnQgKiBNYXRoLlBJKSAqIDAuMTI7XG5cbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5jb2xUb1gocC52aXN1YWxDb2wpICsgcnVzdGxlSml0dGVyO1xuICAgICAgY29uc3Qgc3kgPSBiYXNlU2NyZWVuWSArIHAuaW5PZmZzZXRZICsgYm9iWTtcblxuICAgICAgcC5zcHJpdGUuc2V0UG9zaXRpb24oc3gsIHN5KTtcbiAgICAgIHAuc3ByaXRlLnNldFNjYWxlKHRoaXMucGFkU2NhbGUgKiBkaXBTY2FsZSk7XG4gICAgICBwLnNwcml0ZS5zZXRSb3RhdGlvbihcbiAgICAgICAgcC5iYXNlUm90YXRpb24gKyAocC5kcmlmdFN0YXRlID09PSAndGVsZWdyYXBoJyA/IE1hdGguc2luKG5vd1NlYyAqIDQyKSAqIDAuMTQgOiBNYXRoLnNpbihub3dTZWMgKiAxLjYgKyBwLmJvYlBoYXNlKSAqIDAuMDQpXG4gICAgICApO1xuXG4gICAgICAvLyBHb2xkZW4gZnJvc3QgdGludCB3aGVuIGRyaWZ0LWZyZWV6ZSBpcyBhY3RpdmUgb24gZHJpZnRlciBwYWRzXG4gICAgICBpZiAoZnJvemVuICYmIHAudmFyaWFudCA9PT0gJ2RyaWZ0ZXInKSB7XG4gICAgICAgIHAuc3ByaXRlLnNldFRpbnQoMHhmZmYxYTgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcC5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICB9XG5cbiAgICAgIHAuc2hhZG93LnNldFBvc2l0aW9uKHN4ICsgNSwgc3kgKyA3KTtcbiAgICAgIHAuc2hhZG93LnNldFNjYWxlKGRpcFNjYWxlKTtcblxuICAgICAgaWYgKHAuYnJva2VuRGVjb3kgJiYgIXAuYnJva2VuRGVjb3kuYnJva2VuKSB7XG4gICAgICAgIGNvbnN0IGQgPSBwLmJyb2tlbkRlY295O1xuICAgICAgICBpZiAocC5kcmlmdFN0YXRlID09PSAnaW5jb21pbmcnKSB7XG4gICAgICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gcC5pblByb2dyZXNzLCAzKTtcbiAgICAgICAgICBkLnZpc3VhbENvbCA9IFBoYXNlci5NYXRoLkxpbmVhcihkLmluU3RhcnRDb2wsIGQuY29sLCBlYXNlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBkLnZpc3VhbENvbCA9IGQuY29sO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHdvYmJsZVggPSBNYXRoLnNpbihub3dTZWMgKiA3LjUgKyBkLndvYmJsZVBoYXNlKSAqIDIuNDtcbiAgICAgICAgY29uc3Qgc2lua0JvYiA9IE1hdGguc2luKG5vd1NlYyAqIDUuMiArIGQud29iYmxlUGhhc2UpICogMy4yICsgMi41O1xuICAgICAgICBjb25zdCBieCA9IHRoaXMuY29sVG9YKGQudmlzdWFsQ29sKSArIHdvYmJsZVg7XG4gICAgICAgIGNvbnN0IGJ5ID0gYmFzZVNjcmVlblkgKyBwLmluT2Zmc2V0WSArIHNpbmtCb2I7XG4gICAgICAgIGNvbnN0IHNpbmtTY2FsZSA9IDAuOTYgKyBNYXRoLnNpbihub3dTZWMgKiA0LjYgKyBkLndvYmJsZVBoYXNlKSAqIDAuMDM7XG5cbiAgICAgICAgZC5zcHJpdGUuc2V0UG9zaXRpb24oYngsIGJ5KTtcbiAgICAgICAgZC5zcHJpdGUuc2V0U2NhbGUodGhpcy5wYWRTY2FsZSAqIHNpbmtTY2FsZSk7XG4gICAgICAgIGQuc3ByaXRlLnNldFJvdGF0aW9uKGQuYmFzZVJvdGF0aW9uICsgTWF0aC5zaW4obm93U2VjICogNi44ICsgZC53b2JibGVQaGFzZSkgKiAwLjA4NSk7XG4gICAgICAgIGQuc3ByaXRlLnNldEFscGhhKDAuODggKyBNYXRoLnNpbihub3dTZWMgKiA1LjYgKyBkLndvYmJsZVBoYXNlKSAqIDAuMDgpO1xuICAgICAgICBkLnNoYWRvdy5zZXRQb3NpdGlvbihieCArIDQsIGJ5ICsgNik7XG4gICAgICAgIGQuc2hhZG93LnNldFNjYWxlKHNpbmtTY2FsZSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChwLmZseVNwcml0ZSAmJiBwLmZseUdsb3cgJiYgIXAuZ29sZGVuZmx5Q29sbGVjdGVkKSB7XG4gICAgICAgIGNvbnN0IGhvdmVyWSA9IHN5IC0gMTYgKyBNYXRoLnNpbihub3dTZWMgKiA2LjUgKyBwLmJvYlBoYXNlKSAqIDU7XG4gICAgICAgIGNvbnN0IGhvdmVyWCA9IHN4ICsgTWF0aC5jb3Mobm93U2VjICogMy44ICsgcC5ib2JQaGFzZSkgKiA3O1xuICAgICAgICBwLmZseVNwcml0ZS5zZXRQb3NpdGlvbihob3ZlclgsIGhvdmVyWSk7XG4gICAgICAgIHAuZmx5R2xvdy5zZXRQb3NpdGlvbihob3ZlclgsIGhvdmVyWSArIDIpO1xuICAgICAgICBwLmZseUdsb3cuc2V0U2NhbGUoMC45MiArIE1hdGguc2luKG5vd1NlYyAqIDgpICogMC4xNCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChwLndhdGVyZmFsbEdyb3VwKSB7XG4gICAgICAgIHAud2F0ZXJmYWxsR3JvdXAuc2V0UG9zaXRpb24odGhpcy52aWV3VyAvIDIsIGJhc2VTY3JlZW5ZICsgMTgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25Gcm9nT25DdXJyZW50UGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZCA9IHRoaXMucGFkcy5maW5kKChwKSA9PiBwLnJvd0luZGV4ID09PSB0aGlzLmN1cnJlbnRSb3dJbmRleCk7XG4gICAgaWYgKCFwYWQpIHJldHVybjtcbiAgICBjb25zdCBmeCA9IHBhZC5zcHJpdGUueDtcbiAgICBjb25zdCBmeSA9IHBhZC5zcHJpdGUueSArIDg7XG4gICAgdGhpcy5mcm9nU3ByaXRlLnNldFBvc2l0aW9uKGZ4LCBmeSk7XG4gICAgdGhpcy5mcm9nU2hhZG93LnNldFBvc2l0aW9uKGZ4ICsgNSwgZnkgKyA0KTtcbiAgfVxuXG4gIHByaXZhdGUgY3VsbE9sZFBhZHMoKTogdm9pZCB7XG4gICAgY29uc3QgbWluS2VlcFJvdyA9IHRoaXMuY3VycmVudFJvd0luZGV4IC0gNDtcbiAgICB3aGlsZSAodGhpcy5wYWRzLmxlbmd0aCA+IDAgJiYgdGhpcy5wYWRzWzBdLnJvd0luZGV4IDwgbWluS2VlcFJvdykge1xuICAgICAgY29uc3Qgb2xkID0gdGhpcy5wYWRzLnNoaWZ0KCkhO1xuICAgICAgb2xkLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBvbGQuc2hhZG93LmRlc3Ryb3koKTtcbiAgICAgIG9sZC5yaXBwbGUuZGVzdHJveSgpO1xuICAgICAgb2xkLmJyb2tlbkRlY295Py5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgb2xkLmJyb2tlbkRlY295Py5zaGFkb3cuZGVzdHJveSgpO1xuICAgICAgb2xkLmZseVNwcml0ZT8uZGVzdHJveSgpO1xuICAgICAgb2xkLmZseUdsb3c/LmRlc3Ryb3koKTtcbiAgICAgIG9sZC53YXRlcmZhbGxHcm91cD8uZGVzdHJveSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmFpbkFuZExpZ2h0bmluZyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucmFpbkdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHdpbmRYID0gLTEzNSAtICh0aGlzLnRpZXIgLSAxKSAqIDE4O1xuICAgIGZvciAoY29uc3QgZHJvcCBvZiB0aGlzLnJhaW5Ecm9wcykge1xuICAgICAgZHJvcC54ICs9IHdpbmRYICogZHQ7XG4gICAgICBkcm9wLnkgKz0gZHJvcC5zcGVlZCAqIGR0O1xuICAgICAgaWYgKGRyb3AueSA+IHRoaXMudmlld0ggKyAyNCkge1xuICAgICAgICBkcm9wLnkgPSAtMjAgLSBNYXRoLnJhbmRvbSgpICogNjA7XG4gICAgICAgIGRyb3AueCA9IE1hdGgucmFuZG9tKCkgKiAodGhpcy52aWV3VyArIDE4MCk7XG4gICAgICAgIC8vIE9jY2FzaW9uYWwgcmFpbmRyb3AgcmluZyBvbiB0aGUgd2F0ZXIgc3VyZmFjZVxuICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuMDggJiYgZHJvcC54ID4gdGhpcy5yaXZlckxlZnQgJiYgZHJvcC54IDwgdGhpcy5yaXZlclJpZ2h0KSB7XG4gICAgICAgICAgdGhpcy5hZGRTdXJmYWNlUmlwcGxlKGRyb3AueCwgTWF0aC5yYW5kb20oKSAqIHRoaXMudmlld0gsIDQsIDI0LCAweDljZThmNSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChkcm9wLnggPCAtNDApIHtcbiAgICAgICAgZHJvcC54ID0gdGhpcy52aWV3VyArIDQwO1xuICAgICAgfVxuXG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4YzhmNGZmLCBkcm9wLmFscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhkcm9wLngsIGRyb3AueSk7XG4gICAgICBnLmxpbmVUbyhkcm9wLnggKyB3aW5kWCAqIDAuMDIyLCBkcm9wLnkgKyBkcm9wLmxlbik7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBQZXJpb2RpYyBkcmFtYXRpYyByYWluc3Rvcm0gbGlnaHRuaW5nIGZsYXNoZXNcbiAgICB0aGlzLmxpZ2h0bmluZ1RpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmxpZ2h0bmluZ1RpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMubGlnaHRuaW5nVGltZXIgPSA5ICsgTWF0aC5yYW5kb20oKSAqIDg7XG4gICAgICB0aGlzLmxpZ2h0bmluZ0ZsYXNoID0gMC41MjtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ3RodW5kZXInLCAwLjA2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5saWdodG5pbmdGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMubGlnaHRuaW5nRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmxpZ2h0bmluZ0ZsYXNoIC0gZHQgKiAxLjY1KTtcbiAgICAgIC8vIFN1YnRsZSBkb3VibGUtZmxpY2tlciBmZWVsXG4gICAgICBjb25zdCBmbGlja2VyID0gdGhpcy5saWdodG5pbmdGbGFzaCA+IDAuMjUgJiYgdGhpcy5saWdodG5pbmdGbGFzaCA8IDAuMzQgPyAwLjE0IDogdGhpcy5saWdodG5pbmdGbGFzaDtcbiAgICAgIHRoaXMubGlnaHRuaW5nT3ZlcmxheS5zZXRBbHBoYShmbGlja2VyKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubGlnaHRuaW5nT3ZlcmxheS5hbHBoYSA+IDApIHtcbiAgICAgIHRoaXMubGlnaHRuaW5nT3ZlcmxheS5zZXRBbHBoYSgwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZFN1cmZhY2VSaXBwbGUoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBzdGFydFJhZGl1czogbnVtYmVyLFxuICAgIG1heFJhZGl1czogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3VyZmFjZVJpcHBsZXMubGVuZ3RoID4gMjgpIHtcbiAgICAgIHRoaXMuc3VyZmFjZVJpcHBsZXMuc2hpZnQoKTtcbiAgICB9XG4gICAgdGhpcy5zdXJmYWNlUmlwcGxlcy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgcmFkaXVzOiBzdGFydFJhZGl1cyxcbiAgICAgIG1heFJhZGl1cyxcbiAgICAgIGFscGhhOiAwLjcyLFxuICAgICAgY29sb3IsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN1cmZhY2VSaXBwbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yaXBwbGVHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3Qgc2Nyb2xsU2hpZnQgPSAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IDExNSArICh0aGlzLnRpZXIgLSAxKSAqIDM0IDogNzgpICogZHQgKiAwLjU7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zdXJmYWNlUmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMuc3VyZmFjZVJpcHBsZXNbaV07XG4gICAgICByLnJhZGl1cyArPSAoci5tYXhSYWRpdXMgLSByLnJhZGl1cykgKiBNYXRoLm1pbigxLCBkdCAqIDQuNSkgKyBkdCAqIDI4O1xuICAgICAgci55ICs9IHNjcm9sbFNoaWZ0O1xuICAgICAgci5hbHBoYSAtPSBkdCAqIDEuMTU7XG4gICAgICBpZiAoci5hbHBoYSA8PSAwLjAyIHx8IHIucmFkaXVzID49IHIubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMuc3VyZmFjZVJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGcubGluZVN0eWxlKDIuNSwgci5jb2xvciwgci5hbHBoYSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25XYXRlckRyb3BsZXRzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCB0aW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IGRpc3QgPSAyOCArIE1hdGgucmFuZG9tKCkgKiA0NDtcbiAgICAgIGNvbnN0IGRyb3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ3dhdGVyX2Ryb3AnKVxuICAgICAgICAuc2V0RGVwdGgoMzIpXG4gICAgICAgIC5zZXRUaW50KHRpbnQpXG4gICAgICAgIC5zZXRTY2FsZSgwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUpO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBkcm9wLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHNjYWxlOiAwLjEsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMjgwICsgTWF0aC5yYW5kb20oKSAqIDE0MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRyb3AuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkdvbGRlblNwYXJrbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC4zO1xuICAgICAgY29uc3QgZGlzdCA9IDM2ICsgTWF0aC5yYW5kb20oKSAqIDU0O1xuICAgICAgY29uc3Qgc3BhcmsgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ2dvbGRfc3BhcmtsZScpXG4gICAgICAgIC5zZXREZXB0aCgzNSlcbiAgICAgICAgLnNldFNjYWxlKDAuNyArIE1hdGgucmFuZG9tKCkgKiAwLjYpO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcGFyayxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0IC0gMTQsXG4gICAgICAgIHNjYWxlOiAwLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDQyMCArIE1hdGgucmFuZG9tKCkgKiAxODAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3BhcmsuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bldhdGVyZmFsbFJ1c2goKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMjsgaSsrKSB7XG4gICAgICBjb25zdCBweCA9IHRoaXMucml2ZXJMZWZ0ICsgTWF0aC5yYW5kb20oKSAqIHRoaXMucml2ZXJXaWR0aDtcbiAgICAgIGNvbnN0IHB5ID0gLTIwIC0gTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIGNvbnN0IHB1ZmYgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocHgsIHB5LCAnZm9hbV9wdWZmJylcbiAgICAgICAgLnNldERlcHRoKDM2KVxuICAgICAgICAuc2V0U2NhbGUoMC44ICsgTWF0aC5yYW5kb20oKSAqIDEuMSlcbiAgICAgICAgLnNldEFscGhhKDAuOCk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHB1ZmYsXG4gICAgICAgIHk6IHRoaXMudmlld0ggKyA4MCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA2MjAgKyBNYXRoLnJhbmRvbSgpICogMjYwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlSW4nLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwdWZmLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBmb250U2l6ZTogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDUxYzI0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNzApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGxhYmVsLFxuICAgICAgeTogeSAtIDU0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTAwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gbGFiZWwuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYCR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLmJlc3RIdWRUZXh0LnNldFRleHQoYEJFU1QgJHt0aGlzLmJlc3RTY29yZX1gKTtcbiAgICB0aGlzLnRpZXJCYWRnZVRleHQuc2V0VGV4dChgVElFUiAke3RoaXMudGllcn1gKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTUFYX0xJVkVTOyBpKyspIHtcbiAgICAgIGNvbnN0IGFsaXZlID0gaSA8IHRoaXMubGl2ZXM7XG4gICAgICB0aGlzLmhlYXJ0SWNvbnNbaV0uc2V0QWxwaGEoYWxpdmUgPyAxIDogMC4yMik7XG4gICAgICBpZiAoYWxpdmUpIHtcbiAgICAgICAgdGhpcy5oZWFydEljb25zW2ldLmNsZWFyVGludCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5oZWFydEljb25zW2ldLnNldFRpbnQoMHgyMjM4NDApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3luY0ZyZWV6ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jRnJlZXplSHVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZyZWV6ZVJlbWFpbmluZyA+IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5mcmVlemVCYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgY29uc3QgcGN0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5mcmVlemVSZW1haW5pbmcgLyBGUkVFWkVfRFVSQVRJT04sIDAsIDEpO1xuICAgICAgdGhpcy5mcmVlemVCYXJGaWxsLnNldERpc3BsYXlTaXplKDE0MCAqIHBjdCwgMTApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZyZWV6ZUJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGl0bGVCZXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJlc3RTY29yZSA+IDApIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0VGV4dC5zZXRUZXh0KGBCRVNUIFNDT1JFOiAke3RoaXMuYmVzdFNjb3JlfWApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFRleHQuc2V0VGV4dCgnJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZVRleHQuc2V0VGV4dChtdXRlZCA/ICdPRkYnIDogJ1NGWCcpO1xuICAgIHRoaXMubXV0ZVRleHQuc2V0Q29sb3IobXV0ZWQgPyAnI2ZmOWU4ZicgOiAnI2M4ZmZmMCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAoIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBsZXQgcGFkOiBHYW1lcGFkIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAocGFkc1tpXSkge1xuICAgICAgICBwYWQgPSBwYWRzW2ldO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGF4aXNYID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICBjb25zdCBsZWZ0UHJlc3NlZCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSB8fCBheGlzWCA8IC0wLjU7XG4gICAgY29uc3QgcmlnaHRQcmVzc2VkID0gQm9vbGVhbihwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIHx8IGF4aXNYID4gMC41O1xuICAgIGNvbnN0IGNvbmZpcm1QcmVzc2VkID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s5XT8ucHJlc3NlZCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIGlmIChsZWZ0UHJlc3NlZCAmJiAhdGhpcy5wcmV2R2FtZXBhZExlZnQpIHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5jb21tYW5kSG9wKCdsZWZ0Jyk7XG4gICAgICB9XG4gICAgICBpZiAocmlnaHRQcmVzc2VkICYmICF0aGlzLnByZXZHYW1lcGFkUmlnaHQpIHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5jb21tYW5kSG9wKCdyaWdodCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoY29uZmlybVByZXNzZWQgJiYgIXRoaXMucHJldkdhbWVwYWRDb25maXJtKSB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICB9XG5cbiAgICB0aGlzLnByZXZHYW1lcGFkTGVmdCA9IGxlZnRQcmVzc2VkO1xuICAgIHRoaXMucHJldkdhbWVwYWRSaWdodCA9IHJpZ2h0UHJlc3NlZDtcbiAgICB0aGlzLnByZXZHYW1lcGFkQ29uZmlybSA9IGNvbmZpcm1QcmVzc2VkO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXROZXh0UGFkRGlyKCk6IEhvcERpcmVjdGlvbiB7XG4gICAgY29uc3QgbmV4dFBhZCA9IHRoaXMucGFkcy5maW5kKChwKSA9PiBwLnJvd0luZGV4ID09PSB0aGlzLmN1cnJlbnRSb3dJbmRleCArIDEpO1xuICAgIGlmICghbmV4dFBhZCkgcmV0dXJuICdyaWdodCc7XG4gICAgcmV0dXJuIG5leHRQYWQudGFyZ2V0Q29sIDwgdGhpcy5mcm9nQ29sID8gJ2xlZnQnIDogJ3JpZ2h0JztcbiAgfVxuXG4gIHByaXZhdGUgbmV4dFJvd0hhc0Jyb2tlblBhZCgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0UGFkID0gdGhpcy5wYWRzLmZpbmQoKHApID0+IHAucm93SW5kZXggPT09IHRoaXMuY3VycmVudFJvd0luZGV4ICsgMSk7XG4gICAgcmV0dXJuIEJvb2xlYW4obmV4dFBhZD8uYnJva2VuRGVjb3kgJiYgIW5leHRQYWQuYnJva2VuRGVjb3kuYnJva2VuKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5lID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzY2VuZS5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IHNjZW5lLnNjb3JlLFxuICAgICAgICAgIGJlc3RTY29yZTogc2NlbmUuYmVzdFNjb3JlLFxuICAgICAgICAgIGxpdmVzOiBzY2VuZS5saXZlcyxcbiAgICAgICAgICBtYXhMaXZlczogTUFYX0xJVkVTLFxuICAgICAgICAgIHRpZXI6IHNjZW5lLnRpZXIsXG4gICAgICAgICAgaG9wczogc2NlbmUuaG9wcyxcbiAgICAgICAgICBnb2xkZW5mbGllczogc2NlbmUuZ29sZGVuZmxpZXMsXG4gICAgICAgICAgZnJlZXplUmVtYWluaW5nOiBOdW1iZXIoc2NlbmUuZnJlZXplUmVtYWluaW5nLnRvRml4ZWQoMikpLFxuICAgICAgICAgIG5leHRQYWREaXI6IHNjZW5lLmdldE5leHRQYWREaXIoKSxcbiAgICAgICAgICBuZXh0Um93SGFzQnJva2VuUGFkOiBzY2VuZS5uZXh0Um93SGFzQnJva2VuUGFkKCksXG4gICAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgICB4OiBNYXRoLnJvdW5kKHNjZW5lLmZyb2dTcHJpdGU/LnggPz8gMCksXG4gICAgICAgICAgICB5OiBNYXRoLnJvdW5kKHNjZW5lLmZyb2dTcHJpdGU/LnkgPz8gMCksXG4gICAgICAgICAgICBjb2w6IHNjZW5lLmZyb2dDb2wsXG4gICAgICAgICAgICBpc0hvcHBpbmc6IEJvb2xlYW4oc2NlbmUuYWN0aXZlSG9wKSxcbiAgICAgICAgICB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnN0YXJ0UnVuKCk7XG4gICAgICB9LFxuICAgICAgaG9wKGRpcjogSG9wRGlyZWN0aW9uKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLmNvbW1hbmRIb3AoZGlyKTtcbiAgICAgIH0sXG4gICAgICBzZXRTY29yZShzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnNjb3JlID0gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihzY29yZSkpO1xuICAgICAgICBzY2VuZS5jaGVja0Jyb2tlblBhZFRocmVzaG9sZCgpO1xuICAgICAgICBzY2VuZS5zeW5jSHVkKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJjb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdsZnJfaGlnaF9zY29yZSc7XG5jb25zdCBNVVRFRF9LRVkgPSAnbGZyX211dGVkJztcblxuZnVuY3Rpb24gZ2V0TG9jYWxGYWxsYmFjazxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIGlmIChtZW1vcnlTdG9yZS5oYXMoa2V5KSkge1xuICAgIHJldHVybiBtZW1vcnlTdG9yZS5nZXQoa2V5KSBhcyBUO1xuICB9XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gICAgICBtZW1vcnlTdG9yZS5zZXQoa2V5LCBwYXJzZWQpO1xuICAgICAgcmV0dXJuIHBhcnNlZDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWU6IGlnbm9yZSBTZWN1cml0eUVycm9yXG4gIH1cbiAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbn1cblxuZnVuY3Rpb24gc2V0TG9jYWxGYWxsYmFjazxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiB2b2lkIHtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIEpTT04uc3RyaW5naWZ5KHZhbHVlKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWU6IGlnbm9yZSBTZWN1cml0eUVycm9yXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRCZXN0U2NvcmUoKTogUHJvbWlzZTxudW1iZXI+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWwgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVtYmVyPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKDApLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2YWwpICYmIHZhbCA+IDAgPyBNYXRoLmZsb29yKHZhbCkgOiAwO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIDA7XG4gICAgfVxuICB9XG4gIGNvbnN0IGxvY2FsID0gZ2V0TG9jYWxGYWxsYmFjazxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKTtcbiAgcmV0dXJuIHR5cGVvZiBsb2NhbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKGxvY2FsKSAmJiBsb2NhbCA+IDAgPyBNYXRoLmZsb29yKGxvY2FsKSA6IDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlQmVzdFNjb3JlKHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgY2xlYW4gPSBOdW1iZXIuaXNGaW5pdGUoc2NvcmUpICYmIHNjb3JlID4gMCA/IE1hdGguZmxvb3Ioc2NvcmUpIDogMDtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KEhJR0hfU0NPUkVfS0VZLCBjbGVhbikuY2F0Y2goKCkgPT4ge30pO1xuICB9IGVsc2Uge1xuICAgIHNldExvY2FsRmFsbGJhY2soSElHSF9TQ09SRV9LRVksIGNsZWFuKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZE11dGVkU2V0dGluZygpOiBQcm9taXNlPGJvb2xlYW4+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWwgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDxib29sZWFuPihNVVRFRF9LRVksIGZhbHNlKSxcbiAgICAgICAgbmV3IFByb21pc2U8Ym9vbGVhbj4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShmYWxzZSksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gQm9vbGVhbih2YWwpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuICByZXR1cm4gQm9vbGVhbihnZXRMb2NhbEZhbGxiYWNrPGJvb2xlYW4+KE1VVEVEX0tFWSwgZmFsc2UpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVNdXRlZFNldHRpbmcobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KE1VVEVEX0tFWSwgbXV0ZWQpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICBzZXRMb2NhbEZhbGxiYWNrKE1VVEVEX0tFWSwgbXV0ZWQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiB7IGhpZ2hTY29yZTogbnVtYmVyOyBtdXRlZDogYm9vbGVhbiB9KTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKCFzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuICgpID0+IHt9O1xuICB9XG4gIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IGdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBbSElHSF9TQ09SRV9LRVldOiBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHNuYXAuaGlnaFNjb3JlKSksXG4gICAgICAgIFtNVVRFRF9LRVldOiBCb29sZWFuKHNuYXAubXV0ZWQpLFxuICAgICAgfTtcbiAgICB9LFxuICAgIHsgaW50ZXJ2YWxNczogMTUwMDAgfVxuICApO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQVVBLE9BQUMsV0FBVztBQUVWO0FBU0EsWUFBSUEsZ0JBQWUsV0FBVztBQUM1QixlQUFLLEtBQUs7QUFBQSxRQUNaO0FBQ0EsUUFBQUEsY0FBYSxZQUFZO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUt2QixNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPLFFBQVFDO0FBR25CLGlCQUFLLFdBQVc7QUFHaEIsaUJBQUssa0JBQWtCLENBQUM7QUFDeEIsaUJBQUssZ0JBQWdCO0FBR3JCLGlCQUFLLFVBQVUsQ0FBQztBQUNoQixpQkFBSyxTQUFTLENBQUM7QUFDZixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxhQUFjLE9BQU8sV0FBVyxlQUFlLE9BQU8sWUFBYSxPQUFPLFlBQVk7QUFHM0YsaUJBQUssYUFBYTtBQUNsQixpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGNBQWM7QUFDbkIsaUJBQUssTUFBTTtBQUdYLGlCQUFLLGFBQWE7QUFHbEIsaUJBQUssT0FBTztBQUVaLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLFFBQVEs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
