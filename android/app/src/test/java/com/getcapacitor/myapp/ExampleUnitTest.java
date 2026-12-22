package com.getcapacitor.myapp;

import static org.junit.Assert.assertTrue;
import java.io.File;
import org.junit.Test;

public class ExampleUnitTest {
    @Test
    public void offlineBundleIncludesNativeBridgeAndAssets() {
        for (String path : new String[]{"index.html", "native.js", "app.js", "room.js", "sounds/birds.mp3"}) {
            assertTrue(path, new File("src/main/assets/public", path).isFile());
        }
    }
}
