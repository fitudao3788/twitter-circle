import './App.css'
import TwitterCircleRenderer from "./components/TwitterCircleRenderer.tsx";
import {useEffect, useRef, useState} from "react";
import Swal from 'sweetalert2';
import * as Sentry from "@sentry/react";
import TagManager from "react-gtm-module";
import type {TwitterCircleRendererHandle, TwitterUsers} from "./types.ts";
import Prompt from "./assets/prompt.txt?raw";
import Share from "./assets/share.txt?raw";
import Step1_1 from "./assets/step1-1.png";
import Step2_1 from "./assets/step2-1.png";
import Header from "./components/Header.tsx";
import GlassCard from "./components/GlassCard.tsx";
import AdSenseArea from "./components/AdSenseArea.tsx";

function App() {
  const rendererRef = useRef<TwitterCircleRendererHandle>(null);

  const [twitterCircleData, setTwitterCircleData] = useState<TwitterUsers>([]);
  const [username, setUsername] = useState<string>("");
  const [userNum, setUserNum] = useState<number>(50);
  const [prompt, setPrompt] = useState<string>("");
  const [share, setShare] = useState<string>("");
  const [twitterCircleRawData, setTwitterCircleRawData] = useState<string>("");

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(prompt);
    Swal.fire({
      icon: "success",
      text: 'プロンプトをクリップボードにコピーしました！'
    });
  }

  const handleGenerateTwitterCircle = () => {
    if (!twitterCircleRawData) {
      Swal.fire({
        icon: "error",
        text: 'TwitterCircleのデータを入力してください！'
      });

      return;
    }

    let twitterCircleParsedData = twitterCircleRawData.trim();

    if (twitterCircleParsedData.indexOf('```') !== -1) {
      twitterCircleParsedData = twitterCircleParsedData.replace(/`{3}([a-zA-Z]*)/g,'');
    }

    twitterCircleParsedData = twitterCircleParsedData.replace(/[\u00a0\u200B-\u200D\uFEFF]/g, '');
    twitterCircleParsedData = twitterCircleParsedData.trim();

    try {
      const parsedData = JSON.parse(twitterCircleParsedData) as TwitterUsers;

      setTwitterCircleData(parsedData);
      Swal.fire({
        icon: "success",
        html: 'TwitterCircleの生成に成功しました！<br>ページ下部に生成結果が表示されます！'
      }).then(() => {
        setTimeout(() => {
          const htmlElem = document.scrollingElement || document.documentElement || document.body;
          window.scroll({
            top: htmlElem.scrollHeight - htmlElem.clientHeight,
            behavior: 'smooth',
          });
        }, 500);
      });

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      Sentry.logger.error('failed to parse twitter circle data', {
        rawData: twitterCircleRawData,
        parsedData: twitterCircleParsedData,
      });

      Swal.fire({
        icon: "error",
        html: 'データの解析に失敗しました…<br>手順3からもう一度実行してください！'
      })
    }
  };

  const handlePostToX = () => {
    if (!rendererRef.current) return;

    rendererRef.current.getCanvasBlob().then(blob => {
      if (!blob) return;

      const doShare = () => {
        const shareUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(share)}`;
        const shareElem = document.createElement('a');
        shareElem.href = shareUrl;
        shareElem.target = '_blank';

        document.body.appendChild(shareElem);
        shareElem.click();
        document.body.removeChild(shareElem);
      };

      const item = new ClipboardItem({ 'image/png': blob });
      navigator.clipboard.write([item]).then(() => {
        Swal.fire({
          icon: "success",
          html: '画像をクリップボードにコピーしました！<br>X(旧Twitter)の投稿画面でペーストして投稿してください！'
        }).then(() => doShare());
      }, () => {
        Swal.fire({
          icon: "error",
          html: '画像をクリップボードにコピーできませんでした…<br>画像を長押ししてコピーしてください！'
        });
      });
    });
  };

  const handleCopyImage = () => {
    if (rendererRef.current === null) return;

    rendererRef.current.getCanvasBlob().then(blob => {
      if (blob === null) return;

      const item = new ClipboardItem({ 'image/png': blob });
      navigator.clipboard.write([item]).then(() => {
        Swal.fire({
          icon: "success",
          text: '画像をクリップボードにコピーしました！'
        });
      }, () => {
        Swal.fire({
          icon: "error",
          html: '画像をクリップボードにコピーできませんでした…<br>画像を長押ししてコピーしてください！'
        });
      });
    });
  };

  const handleSaveImage = () => {
    if (rendererRef.current === null) return;

    const imageUrl = rendererRef.current.getCanvasDataURL();

    const downloadLink = document.createElement('a');
    downloadLink.href = imageUrl || '';
    downloadLink.download = 'twitter_circle.png';
    downloadLink.click();
  };

  useEffect(() => {
    TagManager.dataLayer({
      dataLayer: {
        event: 'page_view',
      }
    });
  }, []);

  useEffect(() => {
    setPrompt(
      Prompt
        .replaceAll('{{username}}', username)
        .replaceAll('{{userNum}}', userNum.toString())
    );
  }, [userNum, username]);

  useEffect(() => {
    setShare(
      Share
        .replaceAll('{{username}}', username)
    );
  }, [username]);

  return (
    <>
      <div className="bg-rotate px-1">
        <div className="w-full max-w-[400px] mx-auto py-10">
          <Header />
          <div className="mt-10">
            <GlassCard>
              <h2 className="text-center text-gray-600 text-lg font-bold">-&nbsp;このツールについて&nbsp;-</h2>
              <p className="text-sm mt-1">TwitterCircle by fitudaoはX(旧Twitter)にて絡みのあるユーザーを可視化するツールです。</p>
              <p className="text-sm mt-1">既存のログイン必須のTwitterCircleとは異なり安全に利用することができます。</p>
            </GlassCard>
          </div>
          <div className="mt-10">
            <AdSenseArea />
          </div>
          <div className="mt-10">
            <GlassCard>
              <h2 className="text-center text-gray-600 text-lg font-bold">-&nbsp;使い方&nbsp;-</h2>
              <ul className="list-decimal list-inside mt-3">
                <section>
                  <li>下記のテキストボックスにユーザー名を入力します</li>
                  <p className="text-sm text-gray-500 mt-1">例: fitudao3788</p>
                  {/* @ts-expect-error invalid reference */}
                  <div className="w-full border border-gray-400 mt-1 p-2" contentEditable="plaintext-only" onInput={e => setUsername(e.target.textContent)}></div>
                </section>
                <section className="mt-6">
                  <li>下記のドロップダウンで<br />&emsp;何周のCircleにするかを選択します</li>
                  <select className="w-full border border-gray-400 mt-1 p-2" value={userNum.toString()} onChange={e => setUserNum(parseInt(e.target.value))}>
                    <option value="50">3周</option>
                    <option value="24">2周</option>
                    <option value="9">1周</option>
                  </select>
                </section>
                <section className="mt-6">
                  <li><a className="text-blue-700 font-bold" href="https://x.com/i/grok" target="_blank">Grok</a>を開きます</li>
                </section>
                {/* <section className="mt-6">
                  <li>画面上部中央が「高速」と表示されていない場合<br />&emsp;該当設定を「高速」に変更します</li>
                </section> */}
                <section className="mt-6">
                  <li>「どんなことでもお尋ねください」という部分に<br />&emsp;下記のプロンプトを貼り付けて↑ボタンを押します</li>
                  <img className="w-full border border-gray-400 mt-1" src={Step1_1} alt="Step1" />
                  <div className="border border-gray-400 overflow-y-scroll wrap-break-word w-full h-36 mt-1 p-2" contentEditable="plaintext-only">{prompt}</div>
                  <button className="cursor-pointer border w-full mt-1 py-1" onClick={handleCopyPrompt}>プロンプトをコピー</button>
                </section>
                <section className="mt-6">
                  <li>jsonと書かれた部分の右にあるコピーボタンを押し<br />&emsp;下のテキストボックスにペーストします</li>
                  <p className="text-xs text-red-600 mt-1">※「データの解析に失敗しました」と表示される場合<br />Grokのデータがおかしい可能性があるので再度手順3から実行してください</p>
                  <img className="w-full border border-gray-400 mt-1" src={Step2_1} alt="Step2" />
                  {/* @ts-expect-error invalid reference */}
                  <div className="border border-gray-400 overflow-y-scroll wrap-break-word w-full h-36 mt-1 p-2" contentEditable="plaintext-only" onInput={e => setTwitterCircleRawData(e.target.innerText)}></div>
                  <button className="cursor-pointer border w-full mt-1 py-1" onClick={handleGenerateTwitterCircle}>TwitterCircleを生成</button>
                </section>
                <section className="mt-6">
                  <li>ページ下部に生成結果が表示されます</li>
                  <p className="text-xs text-red-600 mt-1">※Grokのデータ量によっては綺麗な円にならない場合があります</p>
                </section>
              </ul>
            </GlassCard>
          </div>
          { twitterCircleData.length > 0 && (
            <div className="mt-10">
              <GlassCard>
                <h2 className="text-center text-lg font-bold mb-2">-&nbsp;生成結果&nbsp;-</h2>
                <TwitterCircleRenderer data={twitterCircleData} ref={rendererRef} />
                <div className="flex flex-col gap-2 mt-2">
                  <div className="border border-gray-400 p-2 whitespace-pre-wrap" contentEditable="plaintext-only">{share}</div>
                  <button className="cursor-pointer w-full border border-gray-400 py-1" onClick={handlePostToX}>X(旧Twitter)に投稿する！</button>
                  <div className="flex gap-1">
                    <button className="cursor-pointer w-full border border-gray-400 py-1" onClick={handleCopyImage}>画像をコピー</button>
                    <button className="cursor-pointer w-full border border-gray-400 py-1" onClick={handleSaveImage}>画像を保存</button>
                  </div>
                </div>
                <p className="text-center text-gray-600 text-sm mt-5">「#TCbyFitudao」を付けて投稿していただくと<br />開発の励みになります！</p>
              </GlassCard>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default App;
