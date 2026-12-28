class MenuScene {
  layer: WebGLTexture | null = null;
  texture: WebGLTexture | null = null;
  framebuffer: WebGLFramebuffer | null = null;
  width = 0;
  height = 0;
  version = 0;

  ensure(gl: WebGL2RenderingContext, width: number, height: number) {
    if (this.texture && this.width === width && this.height === height) {
      return;
    }
    this.release(gl);
    this.width = width;
    this.height = height;
    this.layer = this.make(gl, gl.NEAREST);
    this.texture = this.make(gl, gl.LINEAR_MIPMAP_LINEAR);
    this.framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      this.texture,
      0,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private make(gl: WebGL2RenderingContext, filter: number) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      this.width,
      this.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  release(gl: WebGL2RenderingContext) {
    gl.deleteTexture(this.layer);
    gl.deleteTexture(this.texture);
    gl.deleteFramebuffer(this.framebuffer);
    this.forget();
  }

  forget() {
    this.layer = null;
    this.texture = null;
    this.framebuffer = null;
  }
}

export { MenuScene };
