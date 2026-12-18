/**
 * Copyright (c) 2024 Huawei Technologies Co., Ltd.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE-MIT file in the root directory of this source tree.
 */

import { RNAbility } from '@rnoh/react-native-openharmony';

export default class EntryAbility extends RNAbility {
  getPagePath() {
    // 复现 cppcrash-20261213173926：入口改为原生循环驱动页（高频跳转 RN 页触发实例销毁竞态）
    // return 'pages/PreloadCrash';
    return 'pages/Index';
  }
}
